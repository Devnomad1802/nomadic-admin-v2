import { api } from "../utils";

/* Admin Join Requests: list, mark call scheduled, approve, decline and revoke
 * (all audited) for every trip, whichever host runs it. */
const JoinRequestsApi = api.injectEndpoints({
  overrideExisting: false,
  endpoints: (builder) => ({
    getAdminJoinRequests: builder.query({
      query: (params = {}) => {
        const q = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== "" && v !== null) q.set(k, v);
        });
        const qs = q.toString();
        return { url: `/admin/join-requests${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["joinRequests"],
    }),
    adminApproveJoinRequest: builder.mutation({
      query: ({ id, note }) => ({
        url: `/admin/join-requests/${id}/approve`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["joinRequests"],
    }),
    adminDeclineJoinRequest: builder.mutation({
      query: ({ id, note }) => ({
        url: `/admin/join-requests/${id}/decline`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["joinRequests"],
    }),
    adminScheduleCallJoinRequest: builder.mutation({
      query: ({ id, note }) => ({
        url: `/admin/join-requests/${id}/call-scheduled`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["joinRequests"],
    }),
    adminRevokeJoinRequest: builder.mutation({
      query: ({ id, note }) => ({
        url: `/admin/join-requests/${id}/revoke`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["joinRequests"],
    }),
  }),
});

export const {
  useGetAdminJoinRequestsQuery,
  useAdminApproveJoinRequestMutation,
  useAdminDeclineJoinRequestMutation,
  useAdminRevokeJoinRequestMutation,
  useAdminScheduleCallJoinRequestMutation,
} = JoinRequestsApi;
export default JoinRequestsApi;
