import { configureStore, createSlice } from '@reduxjs/toolkit';

export function readStoredUser() {
  try {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    return localStorage.getItem('token') && user?.email ? user : null;
  } catch {
    return null;
  }
}

function readTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const session = createSlice({
  name: 'session',
  initialState: { user: readStoredUser() },
  reducers: {
    userChanged(state, { payload }) {
      state.user = payload;
    },
  },
});

const preferences = createSlice({
  name: 'preferences',
  initialState: { theme: readTheme() },
  reducers: {
    setTheme(state, { payload }) {
      state.theme = payload;
    },
  },
});

const { userChanged } = session.actions;
export const { setTheme } = preferences.actions;

export const selectUser = (state) => state.session.user;
export const selectTheme = (state) => state.preferences.theme;
export const syncSession = () => userChanged(readStoredUser());

export function signIn({ token, user }) {
  return (dispatch) => {
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('token', token);
    dispatch(userChanged(user));
  };
}

export function signOut() {
  return (dispatch) => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    dispatch(userChanged(null));
  };
}

export const store = configureStore({
  reducer: { session: session.reducer, preferences: preferences.reducer },
  devTools: import.meta.env.DEV,
});
