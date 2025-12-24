// src/api/profile.js

export const getProfileAPI = async (username) => {
  try {
    const response = await fetch(
      `http://localhost:8080/api/profile?username=${encodeURIComponent(username)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const result = await response.json();

    if (response.ok && result.success) {
/*       console.log("✅ 获取用户信息成功：", result.data);
 */      return result.data;
    } else {
      throw new Error(result.message || "获取个人信息失败");
    }
  } catch (err) {
    console.error("❌ 获取个人信息出错：", err);
    throw err;
  }
};
// 假设你在 ../api/profile.js 中添加两个函数
// 1️⃣ 直接更新基本信息
export const updateBasicInfoAPI = async (username, data) => {
  // 示例接口调用
  return fetch(`http://localhost:8080/api/basic/${username}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((res) => res.json());
};

// profile.js

// 2️⃣ 提交需要管理员审核的信息
export const submitProfileForReviewAPI = async (data) => {
  return fetch(`http://localhost:8080/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((res) => res.json());
};


export const getProfileReviewAPI = async (originalUsername) => {
  try {
    const res = await fetch(`http://localhost:8080/api/review/${originalUsername}`);
    const data = await res.json();
/*     console.log("📡 [getProfileReviewAPI] 返回数据：", data);
 */    return data;
  } catch (error) {
    console.error("❌ [getProfileReviewAPI] 请求失败：", error);
    return { success: false };
  }
};

// 更新 Account
export const updateAccountAPI = async (id, data) => {
  return fetch(`http://localhost:8080/api/account/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(res => res.json());
};



// 更新审核记录
export const updateProfileReviewAPI = async (username, data) => {
  return fetch(`http://localhost:8080/api/updatereview/${username}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(res => res.json());
};

