import { useCallback, useEffect, useRef, useState } from "react";
import {
  useSaveDraftMutation,
  useDeleteDraftMutation,
  useUploadDraftMediaMutation,
  useLazyGetDraftQuery,
} from "../../Redux/services/formDraftsApi";
import { stripAndCollectFiles, snapshotSignature } from "../../utils/draftSnapshot";

/**
 * useFormDraft — backend-persisted Save-as-Draft for a large admin form.
 *
 * The form owns its own state (any shape). This hook owns draft identity,
 * save/upload/delete, optimistic-concurrency, dirty tracking and the
 * unsaved-changes browser warning. The backend is the source of truth; nothing
 * is kept only in localStorage.
 *
 * Usage:
 *   const draft = useFormDraft({ formType: "host", initialRefId: id || null });
 *   draft.track(formState);                 // call every render with live state
 *   await draft.save(formState, { label, section });
 *   draft.adopt(loadedDraft);               // when resuming an existing draft
 */
export function useFormDraft({ formType, initialRefId = null }) {
  const [saveDraftReq] = useSaveDraftMutation();
  const [deleteDraftReq] = useDeleteDraftMutation();
  const [uploadMediaReq] = useUploadDraftMediaMutation();
  const [getDraftReq] = useLazyGetDraftQuery();

  const [draftId, setDraftId] = useState(null);
  const [revision, setRevision] = useState(0);
  const [savedAt, setSavedAt] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | saving | saved | error
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(null); // server draft when a stale save is rejected
  const [isDirty, setIsDirty] = useState(false);
  const [media, setMedia] = useState([]); // durable refs for restored previews

  const baselineSig = useRef(null); // signature at last durable save (or hydrate)
  const draftIdRef = useRef(null);
  const revisionRef = useRef(0);
  useEffect(() => { draftIdRef.current = draftId; }, [draftId]);
  useEffect(() => { revisionRef.current = revision; }, [revision]);

  // Dirty tracking — compare the live snapshot to the last durable save.
  const track = useCallback((state) => {
    const sig = snapshotSignature(state);
    if (baselineSig.current === null) { baselineSig.current = sig; return; }
    setIsDirty((prev) => {
      const next = sig !== baselineSig.current;
      return next === prev ? prev : next;
    });
  }, []);

  // Warn before closing / reloading the tab with unsaved changes. (Only a
  // previously acknowledged server save is guaranteed to survive a close.)
  useEffect(() => {
    if (!isDirty) return undefined;
    const handler = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // Push one pending file to the draft; tolerant — a failed upload is reported
  // but never throws away the rest of the saved form.
  const uploadOne = useCallback(async (id, { field, file, private: isPrivate }) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("field", field);
    fd.append("private", isPrivate ? "true" : "false");
    return uploadMediaReq({ id, formData: fd }).unwrap();
  }, [uploadMediaReq]);

  /**
   * Save the current form as a draft, then upload any newly picked files.
   * Returns { ok, conflict?, draft?, failedUploads }.
   */
  const save = useCallback(async (state, { label = "", section = "" } = {}) => {
    setStatus("saving"); setError("");
    const { snapshot, files } = stripAndCollectFiles(state);
    const body = { formType, data: snapshot, label, lastSection: section };
    const id = draftIdRef.current;
    if (id) { body.id = id; body.revision = revisionRef.current; }
    else if (initialRefId) { body.refId = String(initialRefId); }

    let res;
    try {
      res = await saveDraftReq(body).unwrap();
    } catch (e) {
      if (e?.status === 409 || e?.data?.code === "DRAFT_CONFLICT") {
        setConflict(e?.data?.data || null);
        setStatus("error");
        setError("This draft changed elsewhere. Reload before saving again.");
        return { ok: false, conflict: true };
      }
      setStatus("error");
      setError(e?.data?.message || "Could not save draft.");
      return { ok: false };
    }

    const saved = res?.data;
    const newId = saved?._id || id;
    setDraftId(newId); draftIdRef.current = newId;
    setRevision(saved?.revision ?? revisionRef.current);
    revisionRef.current = saved?.revision ?? revisionRef.current;

    // Upload newly picked files (File placeholders only — restored media is skipped).
    const failedUploads = [];
    for (const f of files) {
      try { await uploadOne(newId, f); }
      catch (err) { failedUploads.push({ field: f.field, message: err?.data?.message || "upload failed" }); }
    }

    // Re-read only to pick up the durable media list after uploads. Revision is
    // NOT taken from here: the save response above is the authoritative revision
    // (uploads no longer bump it server-side), so a stale/cached read can never
    // drag revisionRef backwards and wedge the next save into a false conflict.
    let fresh = saved;
    try {
      const re = await getDraftReq(newId).unwrap();
      fresh = re?.data || saved;
      setMedia(fresh.media || []);
    } catch { /* keep what we have */ }

    baselineSig.current = snapshotSignature(state);
    setIsDirty(false);
    setSavedAt(new Date());
    setStatus(failedUploads.length ? "error" : "saved");
    if (failedUploads.length) setError(`${failedUploads.length} file(s) could not be uploaded. Other fields were saved.`);
    return { ok: true, draft: fresh, failedUploads };
  }, [formType, initialRefId, saveDraftReq, uploadOne, getDraftReq]);

  // Adopt identity from a loaded draft (resume). Does not save. The form
  // applies the data itself; baseline is re-established on the next track().
  const adopt = useCallback((draftObj) => {
    if (!draftObj?._id) return;
    setDraftId(draftObj._id); draftIdRef.current = draftObj._id;
    setRevision(draftObj.revision || 0); revisionRef.current = draftObj.revision || 0;
    setMedia(draftObj.media || []);
    setSavedAt(draftObj.updatedAt ? new Date(draftObj.updatedAt) : null);
    setStatus("saved"); setIsDirty(false);
    baselineSig.current = null; // next track() after hydrate sets the baseline
  }, []);

  // Start a brand-new draft (clears identity so the next save creates a new one).
  const reset = useCallback(() => {
    setDraftId(null); draftIdRef.current = null;
    setRevision(0); revisionRef.current = 0;
    setMedia([]); setSavedAt(null); setStatus("idle"); setIsDirty(false);
    baselineSig.current = null;
  }, []);

  const remove = useCallback(async () => {
    const id = draftIdRef.current;
    if (!id) return { ok: true };
    try {
      await deleteDraftReq(id).unwrap();
      reset();
      return { ok: true };
    } catch (e) {
      return { ok: false, message: e?.data?.message || "Could not delete draft." };
    }
  }, [deleteDraftReq, reset]);

  const dismissConflict = useCallback(() => setConflict(null), []);

  // After a save marks the form clean, let the form re-establish its baseline.
  const markClean = useCallback((state) => { baselineSig.current = snapshotSignature(state); setIsDirty(false); }, []);

  return {
    draftId, revision, savedAt, status, error, conflict, isDirty, media,
    track, save, adopt, reset, remove, dismissConflict, markClean,
  };
}

export default useFormDraft;
