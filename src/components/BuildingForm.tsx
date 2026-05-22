import React, { useState } from 'react';
import { Building } from '../types';
import { Plus, MapPin, Building2, Receipt, Calendar, ShieldAlert } from 'lucide-react';

interface BuildingFormProps {
  onAddBuilding: (b: Omit<Building, 'id'>) => Promise<void>;
  isSubmitting: boolean;
}

export default function BuildingForm({ onAddBuilding, isSubmitting }: BuildingFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'office' | 'hotel' | 'mall' | 'hospital' | 'university' | 'factory'>('office');
  const [latitude, setLatitude] = useState('37.7749');
  const [longitude, setLongitude] = useState('-122.4194');
  const [areaSqm, setAreaSqm] = useState('15000');
  const [monthlyBill, setMonthlyBill] = useState('18000');
  const [occupancy, setOccupancy] = useState('80');
  const [hvacAge, setHvacAge] = useState('8');
  
  // Custom tariff standards default setup
  const [tariffOffPeak, setTariffOffPeak] = useState('0.10');
  const [tariffStandard, setTariffStandard] = useState('0.15');
  const [tariffPeak, setTariffPeak] = useState('0.28');

  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please provide a valid building name.');
      return;
    }

    const latVal = parseFloat(latitude);
    const lngVal = parseFloat(longitude);
    const areaVal = parseFloat(areaSqm);
    const billVal = parseFloat(monthlyBill);
    const occVal = parseFloat(occupancy);
    const ageVal = parseFloat(hvacAge);

    if (isNaN(latVal) || latVal < -90 || latVal > 90) {
      setError('Latitude must be between -90 and 90.');
      return;
    }
    if (isNaN(lngVal) || lngVal < -180 || lngVal > 180) {
      setError('Longitude must be between -180 and 180.');
      return;
    }
    if (isNaN(areaVal) || areaVal <= 0) {
      setError('Area must be a positive number.');
      return;
    }
    if (isNaN(billVal) || billVal <= 0) {
      setError('Monthly bill must be a positive number.');
      return;
    }
    if (isNaN(occVal) || occVal < 0 || occVal > 100) {
      setError('Average occupancy must be between 0% and 100%.');
      return;
    }
    if (isNaN(ageVal) || ageVal < 0) {
      setError('HVAC system age must be a positive number.');
      return;
    }

    try {
      await onAddBuilding({
        name,
        type,
        latitude: latVal,
        longitude: lngVal,
        areaSqm: areaVal,
        monthlyElectricityBill: billVal,
        occupancyPercent: occVal,
        hvacAgeYears: ageVal,
        tariffOffPeak: parseFloat(tariffOffPeak) || 0.08,
        tariffStandard: parseFloat(tariffStandard) || 0.12,
        tariffPeak: parseFloat(tariffPeak) || 0.22,
      });

      // Reset on success
      setName('');
      setError('');
    } catch (err: any) {
      setError(err?.message || 'Failed to submit profile.');
    }
  };

  // Helper coordinate auto-fillers for major hubs
  const fillPresetCoordinates = (city: string) => {
    switch (city) {
      case 'NYC':
        setLatitude('40.7128');
        setLongitude('-74.0060');
        break;
      case 'Miami':
        setLatitude('25.7617');
        setLongitude('-80.1918');
        break;
      case 'SF':
        setLatitude('37.7749');
        setLongitude('-122.4194');
        break;
      case 'Phoenix':
        setLatitude('33.4484');
        setLongitude('-112.0740');
        break;
      case 'London':
        setLatitude('51.5074');
        setLongitude('-0.1278');
        break;
      case 'Singapore':
        setLatitude('1.3521');
        setLongitude('103.8198');
        break;
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-slate-800">
      <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-slate-100/80">
        <Building2 className="w-5 h-5 text-emerald-650" />
        <div>
          <h2 className="text-sm font-bold uppercase tracking-tight text-slate-900">Register Commercial Building</h2>
          <p className="text-xs text-slate-500">Map a new facility to analyze regional climate layers</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Building Name & Type */}
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Building Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Apex Biotech HQ"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Building Segment</label>
            <select
              value={type}
              onChange={(e: any) => setType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
            >
              <option value="office">🏢 Corporate Office</option>
              <option value="hotel">🏨 Hospitality / Hotel</option>
              <option value="mall">🛍️ Shopping Mall / Retail</option>
              <option value="hospital">🏥 Medical / Hospital</option>
              <option value="university">🏫 Education Campus</option>
              <option value="factory">🏭 Manufacturing / Factory</option>
            </select>
          </div>
        </div>

        {/* Coordinates */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center">
              <MapPin className="w-3 h-3 mr-1 text-slate-400" /> Climate Location Specs
            </span>
            <div className="flex flex-wrap gap-1">
              {['SF', 'NYC', 'Miami', 'Phoenix', 'London', 'Singapore'].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => fillPresetCoordinates(city)}
                  className="px-2 py-0.5 bg-white border border-slate-200 hover:bg-slate-100 text-[9px] text-slate-600 font-bold rounded transition-colors"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-1">
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="e.g. 37.7749"
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="e.g. -122.4194"
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Areas, Monthly Bills, Occupancy, HVAC Age */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Area (sqm)</label>
            <input
              type="number"
              value={areaSqm}
              onChange={(e) => setAreaSqm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Monthly Bill ($)</label>
            <input
              type="number"
              value={monthlyBill}
              onChange={(e) => setMonthlyBill(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Occupancy (%)</label>
            <input
              type="number"
              value={occupancy}
              onChange={(e) => setOccupancy(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">HVAC Age (yrs)</label>
            <input
              type="number"
              value={hvacAge}
              onChange={(e) => setHvacAge(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Electricity Tariff Detail Rates ($/kWh) */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center">
            <Receipt className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Electricity Tariff Rates ($/kWh)
          </label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Off-Peak</label>
              <input
                type="number"
                step="0.01"
                value={tariffOffPeak}
                onChange={(e) => setTariffOffPeak(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Standard</label>
              <input
                type="number"
                step="0.01"
                value={tariffStandard}
                onChange={(e) => setTariffStandard(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Peak Hour</label>
              <input
                type="number"
                step="0.01"
                value={tariffPeak}
                onChange={(e) => setTariffPeak(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl shadow-sm hover:shadow-md active:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 text-xs uppercase tracking-wider"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          )}
          <span>{isSubmitting ? 'Analyzing Models...' : 'Register & Run AI Analysis'}</span>
        </button>
      </form>
    </div>
  );
}
