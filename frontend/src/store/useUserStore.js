// src/store/useUserStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

// ✅ 后端基础地址（根据部署情况调整）
const API_BASE = "http://localhost:8080/api";

const useUserStore = create(
  persist(
    (set, get) => ({
      user: null, // 当前登录用户信息

      /**
       * 登录：保存初始用户信息，并通过 ID 拉取完整资料
       * @param {Object} userData 登录返回的用户数据
       */
      login: async (userData) => {
        set({ user: userData }); // 先保存简略信息
        // 拉取完整资料
        if (userData.id) {
          try {
            const res = await fetch(`${API_BASE}/profile/id?id=${userData.id}`);
            const data = await res.json();
            if (data.success && data.data) {
              set({ user: data.data });
              console.log("✅ 用户信息已同步完整:", data.data);
            }
          } catch (err) {
            console.error("❌ 获取完整用户信息失败:", err);
          }
        }
      },

      /**
       * 登出：清空用户信息
       */
      logout: () => {
        set({ user: null });
      },

      /**
       * 本地更新用户信息（不请求后端）
       * @param {Object} newData 新的用户数据
       */
      updateUser: (newData) => {
        set((state) => ({ user: { ...state.user, ...newData } }));
      },

      /**
       * 刷新当前用户信息（通过 ID 拉取最新数据）
       */
      refreshUser: async () => {
        const currentUser = get().user;
        if (!currentUser || !currentUser.id) return;

        try {
          const res = await fetch(`${API_BASE}/profile/id?id=${currentUser.id}`);
          const data = await res.json();
          if (data.success && data.data) {
            set({ user: data.data });
            console.log("✅ 用户信息刷新成功:", data.data);
          }
        } catch (err) {
          console.error("❌ 刷新用户信息失败:", err);
        }
      },

      /**
       * 验证权限是否有效（如权限被降级则登出）
       * @returns {boolean} 权限是否有效
       */
      verifyAccess: async () => {
        const { user, refreshUser, logout } = get();
        if (!user) return false;

        await refreshUser();
        const updatedUser = get().user;

        if (!updatedUser) {
          logout();
          return false;
        }

        // 管理员权限降级检测
        if (user.accessLevel === 1 && updatedUser.accessLevel !== 1) {
          console.warn("⚠️ 当前账户权限已变更，将自动登出");
          logout();
          return false;
        }

        return true;
      },
    }),
    {
      name: "user-storage", // 本地存储名称
      getStorage: () => localStorage, // 使用 localStorage
    }
  )
);

export default useUserStore;
