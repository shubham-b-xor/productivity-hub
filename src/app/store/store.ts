import { configureStore, createSlice } from '@reduxjs/toolkit'

interface UiState {
  sidebarOpen: boolean
  moreOpen: boolean
}

const initialState: UiState = { sidebarOpen: true, moreOpen: false }

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen },
    setSidebarOpen: (state, action: { payload: boolean }) => { state.sidebarOpen = action.payload },
    setMoreOpen: (state, action: { payload: boolean }) => { state.moreOpen = action.payload },
  },
})

export const { toggleSidebar, setSidebarOpen, setMoreOpen } = uiSlice.actions

export const store = configureStore({
  reducer: { ui: uiSlice.reducer },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
