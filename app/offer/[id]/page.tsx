'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

export default function CandidateOfferPage() {
  const params = useParams();
  const offerId = params?.id as string;

  const [offer, setOffer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    async function fetchOffer() {
      if (!offerId) return;
      const { data, error } = await supabase
        .from('offers')
        .select('*')
        .eq('id', offerId)
        .single();

      if (error) {
        console.error('Fetch error:', error);
      } else {
        setOffer(data);
      }
      setLoading(false);
    }
    fetchOffer();
  }, [offerId]);

  const handleRespond = async (status: 'ACCEPTED' | 'REJECTED') => {
    const actionText = status === 'ACCEPTED' ? '接受聘書' : '婉拒聘約';
    if (!confirm(`【二次確認】\n您確定要送出「${actionText}」嗎？\n送出後將即時寫入存證時間戳記且無法再次變更。`)) {
      return;
    }

    setResponding(true);
    try {
      const { error } = await supabase.from('offers').update({
        status: status,
        confirmed_at: new Date().toISOString(),
        responded_ip: '127.0.0.1' // PoC 存證模擬 IP
      }).eq('id', offerId);

      if (error) {
        alert('回覆失敗: ' + error.message);
      } else {
        alert(`已成功回覆：${actionText}！`);
        window.location.reload();
      }
    } finally {
      setResponding(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">聘書資料載入中...</div>;
  if (!offer) return <div className="p-8 text-center text-red-500">查無此 Offer 或連結無效</div>;

  const isExpired = offer.status === 'EXPIRED' || new Date() > new Date(offer.expires_at);

  if (isExpired && offer.status === 'PENDING') {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4 bg-white rounded shadow mt-10">
        <h1 className="text-2xl font-bold text-red-600">此 Offer 已過期失效</h1>
        <p className="text-gray-600">抱歉，該電子聘書已超過有效回覆期限，內容已鎖定隱藏。</p>
        <p className="text-sm text-gray-400">有效期限至：{new Date(offer.expires_at).toLocaleString()}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div className="border p-6 rounded-lg shadow-sm bg-white space-y-6">
        
        {/* 標題與基本狀態 */}
        <div className="border-b pb-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">企業聘書確認書 (Offer Letter)</h1>
            <span className={`px-3 py-1 text-xs font-bold rounded-full ${
              offer.status === 'ACCEPTED' ? 'bg-green-100 text-green-800' :
              offer.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {offer.status}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            受聘人：<strong>{offer.candidate_name}</strong> 先生/女士
          </p>
        </div>

        {/* 職務與核敘薪資 */}
        <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded">
          <div><span className="text-gray-500">任職職稱：</span><strong>{offer.position_title}</strong></div>
          <div><span className="text-gray-500">所屬部門：</span><strong>{offer.department}</strong></div>
          <div><span className="text-gray-500">預計報到日：</span><strong>{offer.onboard_date}</strong></div>
          <div><span className="text-gray-500">底薪（含伙食津貼）：</span><strong>NT$ {Number(offer.base_salary).toLocaleString()}</strong></div>
          <div className="col-span-2 text-xs text-orange-600">
            * 回覆有效期限至：{new Date(offer.expires_at).toLocaleString()}
          </div>
        </div>

        {/* 自訂津貼明細 */}
        {offer.allowances && offer.allowances.length > 0 && (
          <div className="border-t pt-4">
            <h2 className="font-semibold text-gray-800 mb-2">額外津貼項目：</h2>
            <ul className="divide-y divide-gray-100 text-sm">
              {offer.allowances.map((a: any, idx: number) => (
                <li key={idx} className="py-1.5 flex justify-between">
                  <span>{a.name}</span>
                  <span className="font-medium">NT$ {Number(a.amount).toLocaleString()} / 月</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 特殊任用條件明細 */}
        {offer.special_conditions && offer.special_conditions.length > 0 && (
          <div className="border-t pt-4 space-y-2">
            <h2 className="font-semibold text-gray-800">特殊任用約定條款：</h2>
            {offer.special_conditions.map((c: any, idx: number) => (
              <div key={idx} className="bg-amber-50/50 p-3 rounded text-sm space-y-1">
                <p className="font-medium text-amber-900">{idx + 1}. {c.title}</p>
                <p className="text-gray-600 text-xs leading-relaxed whitespace-pre-wrap">{c.full_content}</p>
              </div>
            ))}
          </div>
        )}

        {/* 自訂福利明細 */}
        {offer.benefits && offer.benefits.length > 0 && (
          <div className="border-t pt-4 space-y-2">
            <h2 className="font-semibold text-gray-800">自訂福利說明：</h2>
            {offer.benefits.map((b: any, idx: number) => (
              <div key={idx} className="bg-blue-50/50 p-3 rounded text-sm space-y-1">
                <p className="font-medium text-blue-900">{b.title}</p>
                <p className="text-gray-600 text-xs leading-relaxed">{b.full_content}</p>
              </div>
            ))}
          </div>
        )}

        {/* 其它備註 */}
        {offer.other_notes && (
          <div className="border-t pt-4 text-xs text-gray-500">
            <p className="font-medium text-gray-700">注意事項與說明：</p>
            <p className="mt-1">{offer.other_notes}</p>
          </div>
        )}

        {/* 簽核按鈕區塊 (PENDING 時顯示) */}
        {offer.status === 'PENDING' && (
          <div className="border-t pt-6 flex space-x-4">
            <button
              onClick={() => handleRespond('ACCEPTED')}
              disabled={responding}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded font-bold w-1/2 transition"
            >
              {responding ? '處理中...' : '確認接受聘書'}
            </button>
            <button
              onClick={() => handleRespond('REJECTED')}
              disabled={responding}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded font-bold w-1/2 transition"
            >
              {responding ? '處理中...' : '婉拒'}
            </button>
          </div>
        )}

        {/* 狀態鎖定與時間戳記存證區塊 */}
        {offer.status !== 'PENDING' && (
          <div className="border-t pt-4 p-3 bg-gray-100 rounded text-xs text-gray-600 space-y-1">
            <p className="font-medium text-gray-800">🔒 簽核存證紀錄已鎖定：</p>
            <p>回覆時間戳記：<strong>{new Date(offer.confirmed_at).toLocaleString()}</strong></p>
            <p>來源 IP 存證：<strong>{offer.responded_ip}</strong></p>
          </div>
        )}
      </div>
    </div>
  );
}