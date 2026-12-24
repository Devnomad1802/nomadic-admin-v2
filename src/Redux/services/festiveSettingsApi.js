import { api } from "../utils";

// Admin Festive Theme settings — reads/writes the server singleton.
const FestiveSettingsApis = api.injectEndpoints({
  overrideExisting: false,
  endpoints: (builder) => ({
    getFestiveSettings: builder.query({
      query: () => ({ url: "/admin/festive-settings", method: "GET" }),
      providesTags: ["festiveSettings"],
    }),
    updateFestiveSettings: builder.mutation({
      query: (body) => ({ url: "/admin/festive-settings", method: "PUT", body }),
      invalidatesTags: ["festiveSettings"],
    }),
  }),
});

export const {
  useGetFestiveSettingsQuery,
  useUpdateFestiveSettingsMutation,
} = FestiveSettingsApis;
