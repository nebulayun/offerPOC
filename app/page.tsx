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

  useEffect(() => {
    async function fetchMasters() {
      const { data: a } = await supabase.from('allowance_masters').select('*').eq('is_active', true);
      const { data: c } = await supabase.from('special_condition_masters').select('*').eq('is_active', true);
      const { data: b } = await supabase.from('benefit_masters').select('*').eq('is_active', true);
      setMasters({ allowances: a || [], conditions: c || [], benefits: b || [] });
    }
    fetchMasters();
  }, []);

  const handleAddAllowance = (masterId: string) => {
    const item = masters.allowances.find((x) => x.id === masterId);
    if (item) {
      setSelectedAllowances([...selectedAllowances, { master_id: item.id, name: item.name, amount: 2000, sort_order: selectedAllowances.length + 1 }]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">HR 建立 Offer (PoC)</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className="border p-2 w-full rounded" placeholder="求職者姓名" required onChange={e => setForm({...form, candidate_name: e.target.value})} />
        <input className="border p-2 w-full rounded" placeholder="求職者 Email" type="email" required onChange={e => setForm({...form, candidate_email: e.target.value})} />
        <input className="border p-2 w-full rounded" placeholder="電話" required onChange={e => setForm({...form, candidate_phone: e.target.value})} />
        <input className="border p-2 w-full rounded" placeholder="職稱" required onChange={e => setForm({...form, position_title: e.target.value})} />
        <input className="border p-2 w-full rounded" placeholder="部門" required onChange={e => setForm({...form, department: e.target.value})} />
        <input className="border p-2 w-full rounded" placeholder="底薪" type="number" defaultValue={50000} required onChange={e => setForm({...form, base_salary: Number(e.target.value)})} />
        
        <label className="block text-sm font-medium">自選津貼 (從主檔加載):</label>
        <select className="border p-2 w-full rounded" onChange={e => handleAddAllowance(e.target.value)} defaultValue="">
          <option value="" disabled>請選擇要加入的津貼項目</option>
          {masters.allowances.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        
        <div className="bg-gray-50 p-2 rounded text-sm">
          已加入津貼：{selectedAllowances.map(a => `${a.name} ($${a.amount})`).join(', ') || '無'}
        </div>

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full font-bold">
          產出 Offer 並取得求職者檢視連結
        </button>
      </form>

      {createdLink && (
        <div className="p-4 bg-green-50 border border-green-200 rounded">
          <p className="font-semibold text-green-800">Offer 建立成功！求職者連結：</p>
          <a href={createdLink} target="_blank" className="text-blue-600 underline break-all">{createdLink}</a>
        </div>
      )}
    </div>
  );
}