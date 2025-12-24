export const getPayRecordsAPI = async () => {
  const res = await fetch("http://localhost:8080/api/payrecords");
  if (!res.ok) throw new Error("请求失败");
  const data = await res.json(); // ✅ 解析 JSON

  return data;
};

// api/bankcard.js
export const getDefaultBankCardAPI = async () => {
  const res = await fetch("http://localhost:8080/api/payrecords/default");
  if (!res.ok) throw new Error("请求银行卡失败");
  const card=await res.json();
  console.log('data',card);
  return card;
};
