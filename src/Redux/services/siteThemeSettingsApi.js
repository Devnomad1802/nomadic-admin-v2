import { api } from "../utils";

// Admin Website Theme settings — reads/writes the server singleton.
const SiteThemeSettingsApis = api.injectEndpoints({
  overrideExisting: false,
  endpoints: (builder) => ({
    getSiteThemeSettings: builder.query({
      query: () => ({ url: "/admin/site-theme-settings", method: "GET" }),
      providesTags: ["siteThemeSettings"],
    }),
    updateSiteThemeSettings: builder.mutation({
      query: (body) => ({ url: "/admin/site-theme-settings", method: "PUT", body }),
      invalidatesTags: ["siteThemeSettings"],
    }),
  }),
});

export const {
  useGetSiteThemeSettingsQuery,
  useUpdateSiteThemeSettingsMutation,
} = SiteThemeSettingsApis;
