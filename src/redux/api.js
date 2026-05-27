// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Define a service using a base URL and expected endpoints
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    // baseUrl: "http://192.168.100.84:8000/api/", //ayres
    // baseUrl: "http://10.10.14.60:8000/api/", //rdf
    // baseUrl: "http://127.0.0.1:8000/api/", //mine
    // baseUrl: "http://10.168.230.241:8000/api/",
    // baseUrl: "http://192.168.11.223:8000/api/",
    baseUrl: "http://127.0.0.1:8000/api/",

    prepareHeaders: (headers) => {
      headers.set("Accept", "application/json");
      const token = localStorage.getItem("token");

      token && headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),

  endpoints: (builder) => ({
    postLogin: builder.mutation({
      query: (credentials) => ({
        url: "login",
        method: "POST",
        body: credentials,
      }),
    }),

    putChangePassword: builder.mutation({
      query: (payload) => ({
        url: "change_password",
        method: "PUT",
        body: payload,
      }),
    }),

    // Users endpoints
    getUsers: builder.query({
      query: (params) => ({
        url: "users",
        method: "GET",
        params,
      }),
      providesTags: ["Users"],
    }),

    postUsers: builder.mutation({
      query: (payload) => ({
        url: "register",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Users"]),
    }),

    putUsers: builder.mutation({
      query: (payload) => ({
        url: `users/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Users"]),
    }),

    archiveUsers: builder.mutation({
      query: (id) => ({
        url: `users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Users"]),
    }),

    resetPassword: builder.mutation({
      query: (payload) => ({
        url: "reset_password",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Users"]),
    }),

    // Roles endpoints
    getRole: builder.query({
      query: (params) => ({
        url: "roles",
        method: "GET",
        params,
      }),
      providesTags: ["Roles"],
    }),

    postRoles: builder.mutation({
      query: (payload) => ({
        url: "roles",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Roles"]),
    }),

    putRoles: builder.mutation({
      query: (payload) => ({
        url: `roles/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Roles"]),
    }),

    archiveRoles: builder.mutation({
      query: (id) => ({
        url: `roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Roles"]),
    }),

    // Charging endpoints
    getCharging: builder.query({
      query: (params) => ({
        url: "charging",
        method: "GET",
        params,
      }),
      providesTags: ["Charging"],
    }),

    postCharging: builder.mutation({
      query: (payload) => ({
        url: "charging",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Charging"]),
    }),

    putCharging: builder.mutation({
      query: (payload) => ({
        url: `charging/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Charging"]),
    }),

    archiveCharging: builder.mutation({
      query: (id) => ({
        url: `charging/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Charging"]),
    }),

    syncCharging: builder.mutation({
      query: (params) => ({
        url: "sync_charging",
        method: "POST",
        params,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Charging"]),
    }),

    // Section Header endpoints
    getSectionHeader: builder.query({
      query: (params) => ({
        url: "section_header",
        method: "GET",
        params,
      }),
      providesTags: ["SectionHeader"],
    }),

    postSectionHeader: builder.mutation({
      query: (payload) => ({
        url: "section_header",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["SectionHeader"]),
    }),

    putSectionHeader: builder.mutation({
      query: (payload) => ({
        url: `section_header/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["SectionHeader"]),
    }),

    archiveSectionHeader: builder.mutation({
      query: (id) => ({
        url: `section_header/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["SectionHeader"]),
    }),

    //Questionnaire
    getQuestionnaire: builder.query({
      query: (params) => ({
        url: "questionnaire",
        method: "GET",
        params,
      }),
      providesTags: ["Questionnaire"],
    }),

    postQuestionnaire: builder.mutation({
      query: (payload) => ({
        url: "questionnaire",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Questionnaire"]),
    }),

    putQuestionnaire: builder.mutation({
      query: (payload) => ({
        url: `questionnaire/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Questionnaire"]),
    }),

    archiveQuestionnaire: builder.mutation({
      query: (id) => ({
        url: `questionnaire/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Questionnaire"]),
    }),

    // Answer endpoint
    getAnswer: builder.query({
      query: (params) => ({
        url: "answer",
        method: "GET",
        params,
      }),
      providesTags: ["Answer"],
    }),

    postAnswer: builder.mutation({
      query: (payload) => ({
        url: "answer",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Answer"]),
    }),

    putAnswer: builder.mutation({
      query: (payload) => ({
        url: `answer/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Answer"]),
    }),

    archiveAnswer: builder.mutation({
      query: (id) => ({
        url: `answer/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Answer"]),
    }),

    // create-survey endpoints
    getSurvey: builder.query({
      query: (params) => ({
        url: "survey_form",
        method: "GET",
        params,
      }),
      providesTags: ["Survey"],
    }),

    getSurveyById: builder.query({
      query: (id) => ({
        url: `survey_form/${id}`,
        method: "GET",
      }),
      providesTags: ["Survey"],
    }),

    postSurvey: builder.mutation({
      query: (payload) => ({
        url: "survey_form",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Survey"]),
    }),

    putSurvey: builder.mutation({
      query: (payload) => ({
        url: `survey_form/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Survey"]),
    }),

    archiveSurvey: builder.mutation({
      query: (id) => ({
        url: `survey_form/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error) => (error ? [] : ["Survey"]),
    }),

    // Submit survey response
    postSurveyResponse: builder.mutation({
      query: (payload) => ({
        url: "submit_survey",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (result, error) =>
        error ? [] : ["Survey", "SubmittedSurveys"],
    }),

    // Get submitted surveys
    getSubmittedSurveys: builder.query({
      query: (params) => ({
        url: "submitted_survey",
        method: "GET",
        params,
      }),
      providesTags: ["SubmittedSurveys"],
    }),

    // Export submitted records as Excel
    exportRecords: builder.mutation({
      query: (params) => ({
        url: "records/export",
        method: "GET",
        params,
        responseHandler: (response) => response.blob(),
      }),
    }),

    // Report endpoints
    getReports: builder.query({
      query: (params) => ({
        url: "reports",
        method: "GET",
        params,
      }),
      providesTags: ["Reports"],
    }),

    exportReport: builder.mutation({
      query: (params) => ({
        url: "reports/export",
        method: "GET",
        params,
        headers: {
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

// Export hooks for usage in functional components, which are
// auto-generated based on the defined endpoints
export const {
  usePostLoginMutation,
  usePutChangePasswordMutation,
  useGetUsersQuery,
  useGetChargingQuery,
  useLazyGetChargingQuery,
  useGetRoleQuery,
  useLazyGetRoleQuery,
  usePostRolesMutation,
  usePostUsersMutation,
  usePostChargingMutation,
  usePutRolesMutation,
  usePutUsersMutation,
  useArchiveRolesMutation,
  usePutChargingMutation,
  useSyncChargingMutation,
  useArchiveChargingMutation,
  useArchiveUsersMutation,
  useResetPasswordMutation,
  useGetSectionHeaderQuery,
  usePostSectionHeaderMutation,
  usePutSectionHeaderMutation,
  useArchiveSectionHeaderMutation,
  useGetQuestionnaireQuery,
  usePostQuestionnaireMutation,
  usePutQuestionnaireMutation,
  useArchiveQuestionnaireMutation,
  useGetAnswerQuery,
  usePostAnswerMutation,
  usePutAnswerMutation,
  useArchiveAnswerMutation,
  useGetSurveyQuery,
  useGetSurveyByIdQuery,
  useLazyGetSurveyByIdQuery,
  usePostSurveyMutation,
  usePutSurveyMutation,
  useArchiveSurveyMutation,
  usePostSurveyResponseMutation,
  useGetSubmittedSurveysQuery,
  useExportRecordsMutation,
  useGetReportsQuery,
  useExportReportMutation,
} = api;
