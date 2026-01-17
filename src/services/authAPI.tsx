import { baseAPI } from "@/services/baseAPI";

interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
}

interface LoginPayload {
  username: string;
  password: string;
}

interface LoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

interface UpdateUserPayload {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  image?: string;
}

export const authApi = baseAPI.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginPayload>({
        query: (credentials) => ({
            url: '/auth/login',
            method: 'POST',
            body: credentials,
        }),
    }),
    fetchMe: builder.query<User, void>({
        query: () => ({
            url: '/auth/me',
            method: 'GET',
        }),
    }),
    updateUser: builder.mutation<User, UpdateUserPayload>({
      query: ({ id, ...body }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth', 'User'],
    }),
  }),
});

export const { useLoginMutation, useFetchMeQuery, useUpdateUserMutation } = authApi;
