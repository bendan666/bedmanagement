/** 查询支付卡 */
export const getPaymentCardAPI = async (userId) => {
  try {
    const res = await fetch(
      `http://localhost:8080/api/payment/get?userId=${encodeURIComponent(userId)}`,
      { method: "GET", headers: { "Content-Type": "application/json" } }
    );
    const result = await res.json();
    if (res.ok && result.success) return result.data;
    else throw new Error(result.message || "获取支付卡失败");
  } catch (err) {
    console.error("❌ 获取支付卡出错：", err);
    throw err;
  }
};

/** 创建支付卡
 *  参数: { userId: string, isEmployee: boolean }
 *  返回: paymentCard 对象 (后端 data)
 */
export const createPaymentCardAPI = async ({ userId, isEmployee }) => {
  try {
    const res = await fetch("http://localhost:8080/api/payment/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isEmployee }),
    });

    const result = await res.json();
    if (res.ok && result.success) return result.data;
    else throw new Error(result.message || "创建支付卡失败");
  } catch (err) {
    console.error("❌ 创建支付卡出错：", err);
    throw err;
  }
};

/** 充值支付卡
 *  参数: { cardNumber: string, pin: string, amount: number }
 *  返回: paymentCard 对象 (更新后的)
 */
export const rechargePaymentCardAPI = async ({ cardNumber, pin, amount }) => {
  try {
    const res = await fetch("http://localhost:8080/api/payment/recharge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardNumber, pin, amount }),
    });

    const result = await res.json();
    if (res.ok && result.success) return result.data;
    else throw new Error(result.message || "充值失败");
  } catch (err) {
    console.error("❌ 充值支付卡出错：", err);
    throw err;
  }
};

/** 购买医保
 *  参数: { userId: string, amount: number }  // amount 固定 418
 *  返回: paymentCard 对象 (更新后的 hasInsurance)
 */
export const purchaseInsuranceAPI = async ({ userId, amount }) => {
  try {
    const res = await fetch("http://localhost:8080/api/payment/purchaseInsurance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, amount }),
    });

    const result = await res.json();
    if (res.ok && result.success) return result.data;
    else throw new Error(result.message || "购买医保失败");
  } catch (err) {
    console.error("❌ 购买医保出错：", err);
    throw err;
  }
};


export const getBillingInfoAPI = async (billingId) => {
  const res = await fetch(`http://localhost:8080/api/billing/${billingId}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

// 支付账单
// 支付账单
export const payBillingAPI = async ({ billingId, paymentCardId, actualAmount }) => {
  try {
    const res = await fetch(`http://localhost:8080/api/pay/${billingId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        paymentCardId,
        actualAmount,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "支付失败");
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("支付接口异常:", err);
    throw err;
  }
};
