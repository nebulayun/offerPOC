'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function HRCreateOffer() {
  const [masters, setMasters] = useState<{ allowances: any[]; conditions: any[]; benefits: any[] }>({
    allowances: [],
    conditions: [],
    benefits: []
  });

  const [form, setForm] = useState({
    candidate_name: '',
    candidate_email: '',
    candidate_phone: '',
    position_title: '',
    department: '',
    base_salary: 50000,
    validity_days: 2,
    onboard_date: '2026-09-01',
    other_notes: ''
  });

  const [selectedAllowances, setSelectedAllowances] = useState<any[]>([]);
  const [selectedConditions, setSelectedConditions] = useState<any[]>([]);
  const [selectedBenefits, setSelectedBenefits] = useState<any[]>([]);
  const [createdLink, setCreatedLink] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 1. 載入主檔字典
  useEffect(() => {
    async function fetchMasters() {
      const { data: a } = await supabase.from('allowance_masters').select('*').eq('is_active', true);
      const { data: c } = await supabase.from('special_condition_masters').select('*').eq('is_active', true);
      const { data: b } = await supabase.from('benefit_masters').select('*').eq('is_active', true);
      setMasters({ allowances: a || [], conditions: c || [], benefits: b || [] });
    }
    fetchMasters();
  }, []);

  // 2. 加入津貼
  const handleAddAllowance = (masterId: string) => {
    const item = masters.allowances.find((x) => x.id === masterId);
    if (item && !selectedAllowances.some(x => x.master_id === item.id)) {
      setSelectedAllowances([
        ...selectedAllowances,
        { master_id: item.id, name: item.name, amount: 2000, sort_order: selectedAllowances.length + 1 }
      ]);
    }
  };

  // 3. 加入特殊條件
  const handleAddCondition = (masterId: string) => {
    const item = masters.conditions.find((x) => x.id === masterId);
    if (item && !selectedConditions.some(x => x.master_id === item.id)) {
      setSelectedConditions([
        ...selectedConditions,
        {
          master_id: item.id,
          title: item.title,
          full_content: item.full_content,
          sort_order: selectedConditions.length + 1
        }
      ]);
    }
  };

  // 4. 加入自訂福利
  const handleAddBenefit = (masterId: string) => {
    const item = masters.benefits.find((x) => x.id === masterId);
    if (item && !selectedBenefits.some(x => x.master_id === item.id)) {
      setSelectedBenefits([
        ...selectedBenefits,
        {
          master_id: item.id,
          title: item.title,
          full_content: item.full_content,
          sort_order: selectedBenefits.length + 1
        }
      ]);
    }
  };

  // 5. 提交建立 Offer
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + Number(form.validity_days));

      const { data, error } = await supabase.from('offers').insert([
        {
          ...form,
          allowances: selectedAllowances,
          special_conditions: selectedConditions,
          benefits: selectedBenefits,
          expires_at: expiresAt.toISOString(),
          status: 'PENDING'
        }
      ]).select();

      if (error) {
        alert('建立失敗: ' + error.message);
      } else if (data && data[0]) {
        const offerId = data[0].id;
        setCreatedLink(`${window.location.origin}/offer/${offerId}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">HR 建立 Offer (PRD V2 完整版面)</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. 基本資料區塊 */}
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-700">1. 求職者基本資料</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">求職者姓名 *</label>
              <input
                className="border p-2 w-full rounded"
                required
                onChange={e => setForm({...form, candidate_name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">求職者 Email *</label>
              <input
                className="border p-2 w-full rounded"
                type="email"
                required
                onChange={e => setForm({...form, candidate_email: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">電話 *</label>
              <input
                className="border p-2 w-full rounded"
                required
                onChange={e => setForm({...form, candidate_phone: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">預計報到日 *</label>
              <input
                className="border p-2 w-full rounded"
                type="date"
                defaultValue="2026-09-01"
                required
                onChange={e => setForm({...form, onboard_date: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">應徵部門 *</label>
              <input
                className="border p-2 w-full rounded"
                required
                onChange={e => setForm({...form, department: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">職稱 *</label>
              <input
                className="border p-2 w-full rounded"
                required
                onChange={e => setForm({...form, position_title: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">底薪 (含伙食津貼 NTD) *</label>
              <input
                className="border p-2 w-full rounded"
                type="number"
                defaultValue={50000}
                required
                onChange={e => setForm({...form, base_salary: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">簽核有效天數 (1~7 天) *</label>
              <select
                className="border p-2 w-full rounded"
                defaultValue="2"
                onChange={e => setForm({...form, validity_days: Number(e.target.value)})}
              >
                {[1, 2, 3, 4, 5, 6, 7].map(d => <option key={d} value={d}>{d} 天</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* 2. 自選津貼區塊 */}
        <div className="space-y-3 border-t pt-4">
          <h2 className="font-semibold text-gray-700">2. 自訂津貼項目 (動態快照)</h2>
          <select className="border p-2 w-full rounded" onChange={e => handleAddAllowance(e.target.value)} defaultValue="">
            <option value="" disabled>+ 選擇並加入津貼主檔</option>
            {masters.allowances.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          {selectedAllowances.map((item, idx) => (
            <div key={idx} className="flex items-center space-x-2 bg-gray-50 p-2 rounded">
              <span className="font-medium text-sm w-1/3">{item.name}</span>
              <span className="text-sm">金額: NT$</span>
              <input
                type="number"
                className="border p-1 rounded w-28 text-sm"
                value={item.amount}
                onChange={e => {
                  const copy = [...selectedAllowances];
                  copy[idx].amount = Number(e.target.value);
                  setSelectedAllowances(copy);
                }}
              />
              <button
                type="button"
                className="text-red-500 text-xs px-2"
                onClick={() => setSelectedAllowances(selectedAllowances.filter((_, i) => i !== idx))}
              >
                移除
              </button>
            </div>
          ))}
        </div>

        {/* 3. 特殊任用條件區塊 */}
        <div className="space-y-3 border-t pt-4">
          <h2 className="font-semibold text-gray-700">3. 特殊任用條件 (可微調內容)</h2>
          <select className="border p-2 w-full rounded" onChange={e => handleAddCondition(e.target.value)} defaultValue="">
            <option value="" disabled>+ 選擇並加入特殊任用條件範本</option>
            {masters.conditions.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          {selectedConditions.map((item, idx) => (
            <div key={idx} className="bg-gray-50 p-3 rounded space-y-2">
              <div className="flex justify-between items-center">
                <input
                  className="font-medium border p-1 rounded w-2/3 text-sm"
                  value={item.title}
                  onChange={e => {
                    const copy = [...selectedConditions];
                    copy[idx].title = e.target.value;
                    setSelectedConditions(copy);
                  }}
                />
                <button
                  type="button"
                  className="text-red-500 text-xs"
                  onClick={() => setSelectedConditions(selectedConditions.filter((_, i) => i !== idx))}
                >
                  移除條款
                </button>
              </div>
              <textarea
                className="border p-2 w-full rounded text-xs text-gray-600"
                rows={2}
                value={item.full_content}
                onChange={e => {
                  const copy = [...selectedConditions];
                  copy[idx].full_content = e.target.value;
                  setSelectedConditions(copy);
                }}
              />
            </div>
          ))}
        </div>

        {/* 4. 自訂其它福利區塊 */}
        <div className="space-y-3 border-t pt-4">
          <h2 className="font-semibold text-gray-700">4. 自訂其它福利 (可微調內容)</h2>
          <select className="border p-2 w-full rounded" onChange={e => handleAddBenefit(e.target.value)} defaultValue="">
            <option value="" disabled>+ 選擇並加入福利範本</option>
            {masters.benefits.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
          </select>
          {selectedBenefits.map((item, idx) => (
            <div key={idx} className="bg-gray-50 p-3 rounded space-y-2">
              <div className="flex justify-between items-center">
                <input
                  className="font-medium border p-1 rounded w-2/3 text-sm"
                  value={item.title}
                  onChange={e => {
                    const copy = [...selectedBenefits];
                    copy[idx].title = e.target.value;
                    setSelectedBenefits(copy);
                  }}
                />
                <button
                  type="button"
                  className="text-red-500 text-xs"
                  onClick={() => setSelectedBenefits(selectedBenefits.filter((_, i) => i !== idx))}
                >
                  移除福利
                </button>
              </div>
              <textarea
                className="border p-2 w-full rounded text-xs text-gray-600"
                rows={2}
                value={item.full_content}
                onChange={e => {
                  const copy = [...selectedBenefits];
                  copy[idx].full_content = e.target.value;
                  setSelectedBenefits(copy);
                }}
              />
            </div>
          ))}
        </div>

        {/* 5. 其它備註 */}
        <div className="space-y-2 border-t pt-4">
          <label className="block text-xs font-semibold text-gray-600">5. 其它說明 (other_notes)</label>
          <textarea
            className="border p-2 w-full rounded text-sm"
            rows={2}
            onChange={e => setForm({...form, other_notes: e.target.value})}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 text-white px-4 py-3 rounded hover:bg-blue-700 w-full font-bold text-lg"
        >
          {submitting ? '產出中...' : '產出完整 Offer 並取得專屬連結'}
        </button>
      </form>

      {createdLink && (
        <div className="p-4 bg-green-50 border border-green-200 rounded">
          <p className="font-semibold text-green-800">✅ Offer 建立成功！求職者專屬簽核連結：</p>
          <a href={createdLink} target="_blank" className="text-blue-600 underline break-all font-mono">{createdLink}</a>
        </div>
      )}
    </div>
  );
}