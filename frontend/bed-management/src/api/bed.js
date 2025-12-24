// src/api/bed.js

const BASE_URL = "http://localhost:8080/api/beds";

// 获取所有床位
export const getBedsAPI = async () => {
  try {
    const res = await fetch(BASE_URL);
    if (!res.ok) throw new Error("获取床位失败");
    const data = await res.json();
    return data; // 返回床位数组
  } catch (error) {
    console.error("获取床位失败：", error);
    throw error;
  }
};

// 更新床位状态
// bedId: 床位id
// newStatus: 新状态字符串，例如 "空闲中", "占用中", "维修中", "清洁中"
export const updateBedStatusAPI = async (bedId, newStatus) => {
  try {
    const res = await fetch(`${BASE_URL}/${bedId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: newStatus }),
    });
    if (!res.ok) throw new Error("更新床位状态失败");
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("更新床位状态失败：", error);
    throw error;
  }
};
