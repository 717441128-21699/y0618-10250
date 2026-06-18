import { create } from 'zustand'
import type { Task, Variant, AlignmentStats } from '@/types'
import { mockTasks, generateMockVariants, mockAlignmentStats } from '@/mocks'

interface AppState {
  tasks: Task[]
  currentTask: Task | null
  variants: Variant[]
  selectedVariant: Variant | null
  alignmentStats: AlignmentStats | null
  setCurrentTask: (task: Task | null) => void
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  setSelectedVariant: (variant: Variant | null) => void
  loadTaskData: (taskId: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  tasks: mockTasks,
  currentTask: null,
  variants: [],
  selectedVariant: null,
  alignmentStats: null,

  setCurrentTask: (task) => set({ currentTask: task }),

  addTask: (task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
    })),

  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...updates } : t,
      ),
    })),

  setSelectedVariant: (variant) => set({ selectedVariant: variant }),

  loadTaskData: (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId)
    if (task && task.status === 'completed') {
      set({
        currentTask: task,
        variants: generateMockVariants(150),
        alignmentStats: mockAlignmentStats,
      })
    } else if (task) {
      set({
        currentTask: task,
        variants: [],
        alignmentStats: null,
      })
    }
  },
}))
