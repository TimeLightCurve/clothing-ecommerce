import axios from 'axios'
import { create } from 'zustand'

const createEmptyNavigation = () => ({
  brands: [],
  categories: [],
  events: [],
})

const useNavigationStore = create((set, get) => ({
  navigationByType: {},
  loadingByType: {},
  errorByType: {},

  fetchNavigation: async (type, { force = false } = {}) => {
    if (!type) {
      return createEmptyNavigation()
    }

    const { navigationByType, loadingByType } = get()

    if (!force && navigationByType[type]) {
      return navigationByType[type]
    }

    if (loadingByType[type]) {
      return navigationByType[type] || createEmptyNavigation()
    }

    set((state) => ({
      loadingByType: {
        ...state.loadingByType,
        [type]: true,
      },
      errorByType: {
        ...state.errorByType,
        [type]: '',
      },
    }))

    try {
      const response = await axios.get('/api/navigation', {
        params: { type },
      })

      const navigation = {
        brands: Array.isArray(response.data?.brands) ? response.data.brands : [],
        categories: Array.isArray(response.data?.categories) ? response.data.categories : [],
        events: Array.isArray(response.data?.events) ? response.data.events : [],
      }

      set((state) => ({
        navigationByType: {
          ...state.navigationByType,
          [type]: navigation,
        },
        loadingByType: {
          ...state.loadingByType,
          [type]: false,
        },
      }))

      return navigation
    } catch (error) {
      set((state) => ({
        loadingByType: {
          ...state.loadingByType,
          [type]: false,
        },
        errorByType: {
          ...state.errorByType,
          [type]: 'Failed to load navigation items',
        },
      }))

      return createEmptyNavigation()
    }
  },

  clearNavigation: () =>
    set({
      navigationByType: {},
      loadingByType: {},
      errorByType: {},
    }),
}))

export default useNavigationStore
