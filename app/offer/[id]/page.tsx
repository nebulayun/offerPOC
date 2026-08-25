'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

export default function CandidateOfferPage() {
  const params = useParams();
  const offerId = params?.id as string;

  const [offer, setOffer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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
    if (!confirm(`確定要${status === 'ACCEPTED' ? '接受' : '婉拒'}此 Offer 嗎？`)) return;

    const { error } = await supabase.from('offers').update({
      status: status,
      confirmed_at: new Date().toISOString(),
      responded_ip: '127.0.0.1'
    }).eq('id', offerId);

    if (error) {
      alert('更新失敗: ' + error.message);
    } else {
      alert('回覆成功！');
      window.location.reload();
    }
  };

  if (loading) return <div className="p-8 text-center">載入中...</div>;
  if (!offer) return <div className="p-8 text-center text-red-500">查無此 Offer 或資料讀取失敗</div>;

  const isExpired = offer.status === 'EXPIRED' || new Date() > new Date(offer.expires_at);

  if (isExpired && offer.status === 'PENDING') {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-red-600">此 Offer 已過期失效</h1>
        <p className="text-gray-600">抱歉，該聘書已超過有效回覆期限。</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div className="border p-6 rounded shadow bg-white">
        <h1 className="text-2xl font-bold mb-4">企業聘書確認 (Offer Letter)</h1>
        <p><strong>姓名：</strong>{offer.candidate_name}</p>
        <p><strong>職稱：</strong>{offer.position_title} ({offer.department})</p>
        <p><strong>底薪：</strong>NT$ {offer.base_salary}</p>
        <p><strong>預計報到日：</strong>{offer.onboard_date}</p>
        <p><strong>有效期限至：</strong>{new Date(offer.expires_at).toLocaleString()}</p>
        <p><strong>當前狀態：</strong><span className="font-bold text-blue-600">{offer.status}</span></p>

        <div className="mt-4 border-t pt-4">
          <h2 className="font-semibold">自訂津貼清單 (JSONB 快照)：</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700">
            {offer.allowances && offer.allowances.length > 0 ? (
              offer.allowances.map((a: any, idx: number) => (
                <li key={idx}>{a.name}: NT$ {a.amount}</li>
              ))
            ) : (
              <li>無額外津貼</li>
            )}
          </ul>
        </div>

        {offer.status === 'PENDING' && (
          <div className="mt-6 flex space-x-4">
            <button onClick={() => handleRespond('ACCEPTED')} className="bg-green-600 text-white px-4 py-2 rounded font-bold w-1/2">
              確認接受
            </button>
            <button onClick={() => handleRespond('REJECTED')} className="bg-red-600 text-white px-4 py-2 rounded font-bold w-1/2">
              婉拒
            </button>
          </div>
        )}

        {offer.status !== 'PENDING' && (
          <div className="mt-6 p-3 bg-gray-100 rounded text-sm text-gray-600">
            已於 {new Date(offer.confirmed_at).toLocaleString()} 完成回覆，狀態已鎖定。
          </div>
        )}
      </div>
    </div>
  );
}