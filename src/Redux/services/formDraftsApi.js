import { api } from "../utils";

// Admin form drafts — owner-scoped saved form state for Add/Edit Host and
// Add/Edit Trip (and reusable for other admin forms). Backend is the source of
// truth; see server controllers/formDrafts.js.
const FormDraftsApis = api.injectEndpoints({
  overrideExisting: false,
  endpoints: (builder) => ({
    // List the current admin's drafts, optionally by formType.
    getDrafts: builder.query({
      query: (formType) => ({
        url: formType ? `/form-drafts?formType=${encodeURIComponent(formType)}` : "/form-drafts",
        method: "GET",
      }),
      providesTags: ["formDrafts"],
    }),
    getDraft: builder.query({
      query: (id) => ({ url: `/form-drafts/${id}`, method: "GET" }),
      providesTags: ["formDrafts"],
    }),
    // Save a draft. Body may include { id } to update a specific draft,
    // { refId } to upsert an EDIT draft, or neither to create a NEW-record
    // draft. Include { revision } for optimistic concurrency.
    saveDraft: builder.mutation({
      query: (body) => ({ url: "/form-drafts", method: "POST", body }),
      invalidatesTags: ["formDrafts"],
    }),
    deleteDraft: builder.mutation({
      query: (id) => ({ url: `/form-drafts/${id}`, method: "DELETE" }),
      invalidatesTags: ["formDrafts"],
    }),
    // Upload one file as a durable, draft-scoped asset. `arg` is a FormData with
    // fields: file, field, private?. Returns the stored media reference.
    uploadDraftMedia: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/form-drafts/${id}/media`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["formDrafts"],
    }),
    deleteDraftMedia: builder.mutation({
      query: ({ id, mediaId }) => ({
        url: `/form-drafts/${id}/media/${mediaId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["formDrafts"],
    }),
  }),
});

export const {
  useGetDraftsQuery,
  useLazyGetDraftsQuery,
  useGetDraftQuery,
  useLazyGetDraftQuery,
  useSaveDraftMutation,
  useDeleteDraftMutation,
  useUploadDraftMediaMutation,
  useDeleteDraftMediaMutation,
} = FormDraftsApis;
