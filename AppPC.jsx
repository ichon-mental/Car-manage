import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from './supabaseClient';

export default function AppPC() {
  const [logs, setLogs] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editingLog, setEditingLog] = useState(null);

  const loadLogs = async () => {
    let query = supabase
      .from('vehicle_logs')
      .select('*')
      .order('date', { ascending: false });

    if (startDate) query = query.gte('date', startDate);
    if (endDate) query = query.lte('date', endDate);

    const { data } = await query;
    setLogs(data || []);
  };

  useEffect(() => {
    loadLogs();
  }, [startDate, endDate]);

  // 수정 저장
  const saveEdit = async () => {
    if (!editingLog) return;
    const { error } = await supabase
      .from('vehicle_logs')
      .update({
        start_km: editingLog.start_km,
        end_km: editingLog.end_km,
        driver: editingLog.driver,
        destination: editingLog.destination,
        purpose: editingLog.purpose,
        approval_status: editingLog.approval_status
      })
      .eq('id', editingLog.id);

    if (!error) {
      alert('수정 완료!');
      setEditingLog(null);
      loadLogs();
    }
  };

  // 두 번째 엑셀 양식과 동일하게 다운로드
  const downloadExcel = () => {
    const wsData = [
      ["차량사용 리스트(구모닝)-홍정민", "", "", "", "", "", "", "", "", "", "35L", ""],
      ["운행일자", "출발", "도착", "거리", "연비", "전일잔량", "급유량", "소비량", "잔량", "점검자", "결재상신여부", ""]
    ];

    logs.forEach(log => {
      wsData.push([
        log.date,
        log.start_km,
        log.end_km,
        log.distance,
        0.09,
        '', // 전일잔량 (필요시 계산)
        '', // 급유량
        log.fuel_used,
        '', // 잔량
        log.driver,
        log.approval_status || 0,
        ''
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '구모닝');

    XLSX.writeFile(wb, `차량사용_리스트_구모닝_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const printTable = () => window.print();

  return (
    <div className="p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-10">📋 차량운행 기록 관리 (PC)</h1>

      {/* 기간 검색 */}
      <div className="bg-white p-6 rounded-3xl shadow mb-10">
        <div className="flex gap-4 mb-6">
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-4 border rounded-2xl" />
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-4 border rounded-2xl" />
          <button onClick={loadLogs} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold">검색</button>
          <button onClick={downloadExcel} className="bg-green-600 text-white px-10 py-4 rounded-2xl font-bold">📥 엑셀 다운로드</button>
          <button onClick={printTable} className="bg-purple-600 text-white px-10 py-4 rounded-2xl font-bold">🖨️ 프린트</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 border">운행일자</th>
                <th className="p-4 border">출발km</th>
                <th className="p-4 border">도착km</th>
                <th className="p-4 border">거리</th>
                <th className="p-4 border">연비</th>
                <th className="p-4 border">전일잔량</th>
                <th className="p-4 border">급유량</th>
                <th className="p-4 border">소비량</th>
                <th className="p-4 border">잔량</th>
                <th className="p-4 border">점검자</th>
                <th className="p-4 border">결재상신여부</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => setEditingLog(log)}>
                  <td className="p-4 border">{log.date}</td>
                  <td className="p-4 border">{log.start_km}</td>
                  <td className="p-4 border">{log.end_km}</td>
                  <td className="p-4 border">{log.distance}</td>
                  <td className="p-4 border">0.09</td>
                  <td className="p-4 border">{log.previous_remaining || ''}</td>
                  <td className="p-4 border">{log.fuel_added || ''}</td>
                  <td className="p-4 border">{log.fuel_used}</td>
                  <td className="p-4 border">{log.remaining || ''}</td>
                  <td className="p-4 border">{log.driver}</td>
                  <td className="p-4 border">{log.approval_status ? '✅' : '⬜'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 수정 모달 */}
      {editingLog && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-3xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">기록 수정</h2>
            <input type="number" value={editingLog.start_km} onChange={e => setEditingLog({...editingLog, start_km: parseFloat(e.target.value)})} className="w-full p-4 border rounded mb-4" />
            <input type="number" value={editingLog.end_km} onChange={e => setEditingLog({...editingLog, end_km: parseFloat(e.target.value)})} className="w-full p-4 border rounded mb-4" />
            <input type="text" value={editingLog.driver} onChange={e => setEditingLog({...editingLog, driver: e.target.value})} className="w-full p-4 border rounded mb-4" />
            <label className="block mb-2">결재상신여부</label>
            <select value={editingLog.approval_status ? 1 : 0} onChange={e => setEditingLog({...editingLog, approval_status: e.target.value === '1'})} className="w-full p-4 border rounded mb-6">
              <option value="0">미제출</option>
              <option value="1">제출 완료</option>
            </select>
            <div className="flex gap-4">
              <button onClick={saveEdit} className="flex-1 bg-green-600 text-white py-4 rounded-2xl">저장</button>
              <button onClick={() => setEditingLog(null)} className="flex-1 bg-gray-300 py-4 rounded-2xl">취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}