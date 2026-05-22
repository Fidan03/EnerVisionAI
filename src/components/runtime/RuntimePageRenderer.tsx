import React, { useState, useEffect } from "react";
import { 
  RuntimeSchemaResponse, 
  RuntimeAppState, 
  Region, 
  Action 
} from "../../types/runtime";
import { getRuntimeSchema, triggerFieldChange } from "../../services/runtimeApi";
import { getEnvironmentalData } from "../../services/satelliteApi";
import { estimateSavings } from "../../engines/savingsCalculator";
import { processRecommendations } from "../../engines/recommendationEngine";
import { generateReport } from "../../services/reportApi";
import { simulateEnergyCurve } from "../../data/mockEnergyData";
import { formatCurrency } from "../../utils/formatters";
import { RuntimeRegion } from "./RuntimeRegion";
import { ActionRenderer } from "./ActionRenderer";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { mockBuildings } from "../../data/buildingsData";
import { 
  Building2, 
  LineChart, 
  Satellite, 
  Sparkles, 
  FileSpreadsheet, 
  Settings, 
  Info,
  CheckCircle,
  HelpCircle
} from "lucide-react";

export function RuntimePageRenderer() {
  const [schema, setSchema] = useState<RuntimeSchemaResponse | null>(null);
  const [activeTab, setActiveTab] = useState<string>("map-view");
  const [appState, setAppState] = useState<RuntimeAppState>({
    formData: {},
    calculation: null,
    environment: null,
    energy: null,
    recommendations: [],
    report: null
  });

  const [isLoadingSchema, setIsLoadingSchema] = useState<boolean>(true);
  const [isRefreshingEnv, setIsRefreshingEnv] = useState<boolean>(false);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [isGeneratingRecommendations, setIsGeneratingRecommendations] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  
  const [notification, setNotification] = useState<{ text: string; type: "success" | "info" | "error" } | null>(null);

  // Load baseline dynamic schema on frame startup
  useEffect(() => {
    async function loadInitialState() {
      try {
        const schemaData = await getRuntimeSchema();
        setSchema(schemaData);

        // Prepopulate default form values in accordance with schemas
        const initialForm: Record<string, any> = {
          selectedBuildingId: "baku-business-center"
        };
        schemaData.pageSchema.regions.forEach((region) => {
          region.groups.forEach((group) => {
            group.objects.forEach((obj) => {
              if (obj.defaultValue !== undefined) {
                initialForm[obj.id] = obj.defaultValue;
              }
            });
          });
        });

        // Prepopulate metrics for default Baku Business Center to avoid empty initial dashboard cards
        const centerBuilding = mockBuildings[0];
        const simulatedEnv = {
          temperature: 28,
          humidity: 50,
          solarRadiation: 750,
          windSpeed: 14,
          urbanHeatScore: 82,
          roofSolarExposureScore: 72,
          coolingDemandRisk: "High" as any,
          peakHeatWindow: "12:00 - 16:30",
          weatherAdjustedHvacLoadEstimate: 8100,
          coolingForecast: [
            { time: "08:00", temp: 24, load: 370 },
            { time: "12:00", temp: 29, load: 647 },
            { time: "16:00", temp: 31, load: 740 },
            { time: "20:00", temp: 26, load: 462 }
          ]
        };

        const simulatedCalc = {
          wasteRiskScore: centerBuilding.wasteRiskScore,
          savingsRate: Math.round((centerBuilding.estimatedMonthlySavings / centerBuilding.monthlyElectricityBill) * 100),
          monthlySavings: centerBuilding.estimatedMonthlySavings,
          annualSavings: centerBuilding.estimatedMonthlySavings * 12,
          co2ReductionTons: Math.round(centerBuilding.estimatedMonthlySavings * 0.0051 * 12 * 10) / 10
        };

        const simulatedWeeklyUsage = simulateEnergyCurve(centerBuilding.monthlyElectricityBill);

        const simulatedRecommendations = [
          {
            title: "Optimize Chiller Sequencing",
            description: "Initialize automated stage management for the compressor loop to prevent rapid staging cycles during peak heat hours.",
            priority: "High" as any,
            estimatedMonthlySaving: Math.round(centerBuilding.estimatedMonthlySavings * 0.45),
            difficulty: "Easy" as any,
            reason: `${centerBuilding.name} peaks during high occupancy periods under High risk exposure.`
          },
          {
            title: "Setback Schedule Tweaks",
            description: `Regulate thermostat profiles dynamically to match the building's specific ${centerBuilding.occupancyPercent}% occupancy cycle.`,
            priority: "Medium" as any,
            estimatedMonthlySaving: Math.round(centerBuilding.estimatedMonthlySavings * 0.35),
            difficulty: "Easy" as any,
            reason: "Matching the building's dynamic core schedules saves up to 17% of baseline losses."
          },
          {
            title: "Active Thermal Envelope Shielding",
            description: "Deploy low-emissivity coating or mechanical window film on southern facade glass.",
            priority: "Low" as any,
            estimatedMonthlySaving: Math.round(centerBuilding.estimatedMonthlySavings * 0.20),
            difficulty: "Hard" as any,
            reason: "Counteracts high rooftop solar exposure score of 72/100."
          }
        ];

        const simulatedReport = {
          buildingName: centerBuilding.name,
          buildingType: centerBuilding.type,
          latitude: centerBuilding.latitude,
          longitude: centerBuilding.longitude,
          areaSqm: centerBuilding.areaSqm,
          currentMonthlyBill: centerBuilding.monthlyElectricityBill,
          estimatedMonthlySavings: centerBuilding.estimatedMonthlySavings,
          estimatedAnnualSavings: centerBuilding.estimatedMonthlySavings * 12,
          co2ReductionTons: simulatedCalc.co2ReductionTons,
          topRecommendations: simulatedRecommendations.map(r => r.title),
          executiveSummary: `Through smart chiller scheduled offsets, Baku Business Center can mitigate critical energy waste. Adjusting dynamic sequencing yields an expected 17% monthly tariff optimization margin.`
        };

        setAppState({
          formData: initialForm,
          calculation: simulatedCalc,
          environment: simulatedEnv,
          energy: {
            weeklyUsage: simulatedWeeklyUsage
          },
          recommendations: simulatedRecommendations,
          report: simulatedReport
        });
      } catch (err) {
        setNotification({ text: "Failed to pull Dynamic EnerVision schema indicators", type: "error" });
      } finally {
        setIsLoadingSchema(false);
      }
    }
    loadInitialState();
  }, []);

  const triggerNotification = (text: string, type: "success" | "info" | "error" = "success") => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Triggers backend rules engine to re-verify constraints (e.g. hotel labels or maintenance alerts)
  const handleFieldChange = async (id: string, value: any) => {
    if (!schema) return;
    
    // Check if the update is coming from a building selected on our Baku Map
    if (id === "selectedBuilding") {
      const building = value;

      const updatedFormData = {
        ...appState.formData,
        selectedBuildingId: building.id,
        buildingName: building.name,
        buildingType: building.type,
        areaSqm: building.areaSqm,
        monthlyElectricityBill: building.monthlyElectricityBill,
        occupancyPercent: building.occupancyPercent,
        hvacAgeYears: building.hvacAgeYears,
        latitude: building.latitude,
        longitude: building.longitude
      };

      const simulatedEnv = {
        temperature: 28 + (building.id === 'caspian-hotel' ? 2 : building.id === 'tech-university-campus' ? -3 : 0),
        humidity: 50 + (building.id === 'caspian-hotel' ? 15 : -8),
        solarRadiation: 750 + (building.id === 'central-hospital' ? 50 : -80),
        windSpeed: 14 + (building.id === 'caspian-hotel' ? 12 : -4),
        urbanHeatScore: Math.round(building.energyEfficiencyScore * 0.9 + 15),
        roofSolarExposureScore: Math.round(building.wasteRiskScore * 0.85 + 10),
        coolingDemandRisk: (building.wasteRiskScore > 85 ? 'Extreme' : building.wasteRiskScore > 70 ? 'High' : building.wasteRiskScore > 50 ? 'Medium' : 'Low') as any,
        peakHeatWindow: "12:00 - 16:30",
        weatherAdjustedHvacLoadEstimate: Math.round(building.monthlyElectricityBill * 0.44 / 100) * 100,
        coolingForecast: [
          { time: "08:00", temp: 24, load: Math.round(building.monthlyElectricityBill * 0.02) },
          { time: "12:00", temp: 29, load: Math.round(building.monthlyElectricityBill * 0.035) },
          { time: "16:00", temp: 31, load: Math.round(building.monthlyElectricityBill * 0.04) },
          { time: "20:00", temp: 26, load: Math.round(building.monthlyElectricityBill * 0.025) }
        ]
      };

      const simulatedCalc = {
        wasteRiskScore: building.wasteRiskScore,
        savingsRate: Math.round((building.estimatedMonthlySavings / building.monthlyElectricityBill) * 100),
        monthlySavings: building.estimatedMonthlySavings,
        annualSavings: building.estimatedMonthlySavings * 12,
        co2ReductionTons: Math.round(building.estimatedMonthlySavings * 0.0051 * 12 * 10) / 10
      };

      const simulatedWeeklyUsage = simulateEnergyCurve(building.monthlyElectricityBill);

      const simulatedRecommendations = [
        {
          title: "Optimize Chiller Sequencing",
          description: `Initialize automated stage management for the ${building.hvacAgeYears > 10 ? 'aging ' : ''}compressor loop to prevent rapid staging cycles during peak heat hours.`,
          priority: "High" as any,
          estimatedMonthlySaving: Math.round(building.estimatedMonthlySavings * 0.45),
          difficulty: (building.hvacAgeYears > 10 ? 'Medium' : 'Easy') as any,
          reason: `${building.name} peaks during high occupancy periods under ${simulatedEnv.coolingDemandRisk} risk exposure.`
        },
        {
          title: "Setback Schedule Tweaks",
          description: `Regulate thermostat profiles dynamically to match the building's specific ${building.occupancyPercent}% occupancy cycle.`,
          priority: "Medium" as any,
          estimatedMonthlySaving: Math.round(building.estimatedMonthlySavings * 0.35),
          difficulty: "Easy" as any,
          reason: `Matching the building's dynamic core schedules saves up to ${simulatedCalc.savingsRate}% of baseline losses.`
        },
        {
          title: "Active Thermal Envelope Shielding",
          description: "Deploy low-emissivity coating or mechanical window film on southern facade glass.",
          priority: "Low" as any,
          estimatedMonthlySaving: Math.round(building.estimatedMonthlySavings * 0.20),
          difficulty: "Hard" as any,
          reason: `Counteracts high rooftop solar exposure score of ${simulatedEnv.roofSolarExposureScore}/100.`
        }
      ];

      const simulatedReport = {
        buildingName: building.name,
        buildingType: building.type,
        latitude: building.latitude,
        longitude: building.longitude,
        areaSqm: building.areaSqm,
        currentMonthlyBill: building.monthlyElectricityBill,
        estimatedMonthlySavings: building.estimatedMonthlySavings,
        estimatedAnnualSavings: building.estimatedMonthlySavings * 12,
        co2ReductionTons: simulatedCalc.co2ReductionTons,
        topRecommendations: simulatedRecommendations.map(r => r.title),
        executiveSummary: `Through smart chiller scheduled offsets, ${building.name} can mitigate critical energy waste. Adjusting dynamic sequencing yields an expected ${simulatedCalc.savingsRate}% monthly tariff optimization margin.`
      };

      setAppState({
        formData: updatedFormData,
        calculation: simulatedCalc,
        environment: simulatedEnv,
        energy: {
          weeklyUsage: simulatedWeeklyUsage
        },
        recommendations: simulatedRecommendations,
        report: simulatedReport
      });

      // Route the user straight to the active analysis dashboard representation
      setActiveTab("dashboard");
      triggerNotification(`${building.name} parameters loaded!`, "success");
      return;
    }

    // Optimistic local state update
    setAppState((prev) => ({
      ...prev,
      formData: {
        ...prev.formData,
        [id]: value
      }
    }));

    try {
      // Query the backend schema engine for logical updates
      const result = await triggerFieldChange({
        fieldId: id,
        newValue: value,
        currentSchema: schema,
        formData: appState.formData
      });

      // Commit updated dynamic schemas and backend patches back down to our renderer
      setSchema(result.updatedSchema);
      setAppState((prev) => ({
        ...prev,
        formData: {
          ...prev.formData,
          ...result.formDataUpdates
        }
      }));
    } catch (err) {
      console.error("Dynamic update bypass failed", err);
    }
  };

  // Dispatches actions based on metadata schemas
  const handleTriggerAction = async (actionId: string) => {
    if (!schema) return;

    // A. CALCULATE SAVINGS TRIGGER
    if (actionId === "calculate-savings") {
      setIsCalculating(true);
      triggerNotification("Thermodynamic simulation active. Modeling chiller efficiencies...", "info");
      
      try {
        // Core environmental profiles dependencies
        let envData = appState.environment;
        if (!envData) {
          // fallback to simulated satellite vectors
          const lat = parseFloat(appState.formData.latitude) || 40.4093;
          const lng = parseFloat(appState.formData.longitude) || 49.8671;
          envData = await getEnvironmentalData(lat, lng);
        }

        const metrics = await estimateSavings(appState.formData, envData);
        const usageCurve = simulateEnergyCurve(parseFloat(appState.formData.monthlyElectricityBill) || 18500);

        setAppState((prev) => ({
          ...prev,
          environment: prev.environment || envData,
          calculation: {
            wasteRiskScore: metrics.wasteRiskScore,
            savingsRate: metrics.savingsRate,
            monthlySavings: metrics.monthlySavings,
            annualSavings: metrics.annualSavings,
            co2ReductionTons: metrics.co2ReductionTons
          },
          energy: {
            weeklyUsage: usageCurve
          }
        }));

        triggerNotification(`Savings calculated! Target monthly offset: +$${metrics.monthlySavings.toLocaleString()}`, "success");
        // Automatically route user to dashboard tab for presentation preview
        setActiveTab("dashboard");
      } catch (err) {
        triggerNotification("Mathematical engine experienced scaling variance. Retry profile input.", "error");
      } finally {
        setIsCalculating(false);
      }
    }

    // B. REFRESH ENVIRONMENTAL DATA
    if (actionId === "refresh-satellite-data") {
      setIsRefreshingEnv(true);
      triggerNotification("Opening orbital data channels. Syncing NASA POWER sensors...", "info");
      
      try {
        const lat = parseFloat(appState.formData.latitude) || 40.4093;
        const lng = parseFloat(appState.formData.longitude) || 49.8671;
        const data = await getEnvironmentalData(lat, lng);

        setAppState((prev) => ({
          ...prev,
          environment: data
        }));

        triggerNotification(`Satellite sync complete! Ambient rooftop temperature is ${data.temperature}°C`, "success");
        setActiveTab("satellite-weather");
      } catch (err) {
        triggerNotification("Failed to handshake satellite signals.", "error");
      } finally {
        setIsRefreshingEnv(false);
      }
    }

    // C. GENERATE AI RECOMMENDATIONS WITH LOCAL SERVICES OR BACKEND ENDPOINTS
    if (actionId === "generate-ai-recommendations") {
      setIsGeneratingRecommendations(true);
      triggerNotification("Triggering EnerVision Neural model recommendations...", "info");

      try {
        if (!appState.calculation) {
          // Calculate placeholder baseline first
          const lat = parseFloat(appState.formData.latitude) || 40.4093;
          const lng = parseFloat(appState.formData.longitude) || 49.8671;
          const env = appState.environment || await getEnvironmentalData(lat, lng);
          const metrics = await estimateSavings(appState.formData, env);
          
          const recs = await processRecommendations(appState.formData, env, metrics);
          
          setAppState((prev) => ({
            ...prev,
            environment: prev.environment || env,
            calculation: metrics,
            recommendations: recs
          }));
        } else {
          const recs = await processRecommendations(
            appState.formData,
            appState.environment!,
            appState.calculation
          );

          setAppState((prev) => ({
            ...prev,
            recommendations: recs
          }));
        }

        triggerNotification("Smart operational checklists compiled successfully!", "success");
        setActiveTab("ai-recommendations");
      } catch (err) {
        triggerNotification("Model service experienced congestion. Reverting to rule matrices.", "error");
      } finally {
        setIsGeneratingRecommendations(false);
      }
    }

    // D. EXPORT EXECUTIVE REPORT
    if (actionId === "export-report") {
      setIsExporting(true);
      triggerNotification("Compiling facility thermodynamic report card...", "info");

      try {
        // Gather necessary parameters
        let envVal = appState.environment;
        let metricsVal = appState.calculation;
        let recsVal = appState.recommendations;

        const fallbackLat = parseFloat(appState.formData.latitude) || 40.4093;
        const fallbackLng = parseFloat(appState.formData.longitude) || 49.8671;

        if (!envVal) {
          envVal = await getEnvironmentalData(fallbackLat, fallbackLng);
        }
        if (!metricsVal) {
          metricsVal = await estimateSavings(appState.formData, envVal);
        }
        if (recsVal.length === 0) {
          recsVal = await processRecommendations(appState.formData, envVal, metricsVal);
        }

        const reportDetails = await generateReport(
          {
            buildingName: appState.formData.buildingName || "Baku Business Center",
            buildingType: appState.formData.buildingType || "Office",
            latitude: fallbackLat,
            longitude: fallbackLng,
            areaSqm: parseFloat(appState.formData.areaSqm) || 8500,
            monthlyElectricityBill: parseFloat(appState.formData.monthlyElectricityBill) || 18500
          },
          envVal,
          metricsVal,
          recsVal
        );

        setAppState((prev) => ({
          ...prev,
          environment: envVal,
          calculation: metricsVal,
          recommendations: recsVal,
          report: reportDetails
        }));

        triggerNotification("Executive report drafted! Check 'Advisory Summary'", "success");
        setActiveTab("report");
      } catch (err) {
        triggerNotification("Failed to audit financial templates.", "error");
      } finally {
        setIsExporting(false);
      }
    }
  };

  if (isLoadingSchema) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-emerald-600 animate-spin" />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest animate-pulse">
          Retrieving dynamic B2B page registry from EnerVision Core...
        </p>
      </div>
    );
  }

  if (!schema) return null;

  // Find currently active region tab from schema
  const currentRegion = schema.pageSchema.regions.find(r => r.id === activeTab);

  // Icon routers for tabs
  const getTabIcon = (tabId: string) => {
    switch (tabId) {
      case "building-profile": return <Building2 className="w-4 h-4" />;
      case "dashboard": return <LineChart className="w-4 h-4" />;
      case "satellite-weather": return <Satellite className="w-4 h-4" />;
      case "ai-recommendations": return <Sparkles className="w-4 h-4" />;
      case "report": return <FileSpreadsheet className="w-4 h-4" />;
      default: return <Settings className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      {/* Top Notification Banner */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in max-w-sm">
          <div className={`p-4 rounded-xl border flex items-start space-x-3 shadow-md ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-250 text-emerald-800' :
            notification.type === 'error' ? 'bg-rose-50 border-rose-150 text-rose-800' :
            'bg-slate-900 border-slate-800 text-slate-50'
          }`}>
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-xs font-medium leading-relaxed">{notification.text}</p>
          </div>
        </div>
      )}

      {/* Corporate Header */}
      <header className="bg-white border-b border-slate-150/85 sticky top-0 z-30 block-print">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-slate-900 text-emerald-400 rounded-xl flex items-center justify-center font-black text-xs shadow-xs">
              EV
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h1 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  {schema.pageSchema.title}
                </h1>
                <Badge variant="emerald" className="px-1.5 py-0.5 text-[8px]">
                  B2B SaaS MVP
                </Badge>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                Dynamic Schema-Driven Operational Dashboard
              </p>
            </div>
          </div>

          {/* Quick Stats Pillar */}
          {appState.calculation && (
            <div className="hidden md:flex items-center space-x-4 border-l border-slate-150 pl-4">
              <div className="text-right">
                <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide block">
                  Est. Annual Cost Reduction
                </span>
                <span className="text-sm font-extrabold text-emerald-600 font-mono">
                  {formatCurrency(appState.calculation.annualSavings)} /Yr
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide block">
                  Waste Exposure
                </span>
                <span className="text-sm font-extrabold text-slate-800 font-mono">
                  {appState.calculation.wasteRiskScore}%
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 flex flex-col lg:flex-row gap-6">
        {/* Dynamic Sidebar Control / Navigation Tabs */}
        <div className="w-full lg:w-64 shrink-0 block-print">
          <div className="bg-white border border-slate-150 rounded-2xl p-4 sticky top-24 shadow-2xs space-y-4">
            <div className="pb-2 border-b border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">
                Analysis Modules
              </span>
            </div>

            {/* Navigation Buttons List */}
            <nav className="flex flex-col space-y-1">
              {schema.pageSchema.regions.map((region) => {
                const isActive = region.id === activeTab;
                
                // Track missing information warning badge
                const isProfileCompleted = appState.formData.buildingName && appState.formData.areaSqm && appState.formData.monthlyElectricityBill;
                const showBadge = region.id !== 'building-profile' && region.id !== 'map-view' && !isProfileCompleted;

                return (
                  <button
                    key={region.id}
                    onClick={() => {
                      if (showBadge) {
                        triggerNotification("Please fill primary Building parameters before reading analysis", "info");
                        return;
                      }
                      setActiveTab(region.id);
                    }}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-xs font-bold transition-all relative cursor-pointer ${
                      isActive
                        ? "bg-slate-900 border border-slate-900 text-white shadow-xs"
                        : "hover:bg-slate-50 border border-transparent text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center space-x-2.5">
                      <span className={isActive ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-700"}>
                        {getTabIcon(region.id)}
                      </span>
                      <span>{region.title}</span>
                    </span>

                    {showBadge && (
                      <span className="text-[8px] bg-slate-100 border text-slate-400 rounded-md py-0.5 px-1.5 font-bold uppercase tracking-wider scale-90">
                        Pending
                      </span>
                    )}

                    {isActive && (
                      <span className="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Informational Help Alertcard */}
            <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl space-y-1.5">
              <div className="flex items-center space-x-1.5 text-slate-700">
                <Info className="w-3.5 h-3.5" />
                <span className="text-[10px] uppercase font-bold tracking-wider">How to Demo</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                1. Edit parameters in <strong className="text-slate-800">Building Profile</strong>.<br />
                2. Execute actions to trigger dynamic validations and AI recommendations.
              </p>
            </div>
          </div>
        </div>

        {/* Content Panel Area */}
        <div className="flex-1 space-y-6">
          {/* Header Summary card */}
          <Card className="p-5 border-l-4 border-l-slate-900 bg-white shadow-2xs block-print">
            <h2 className="text-base font-black text-slate-900 tracking-wide uppercase">
              {currentRegion?.title || "Overview"} Region
            </h2>
            <p className="text-xs text-slate-500 mt-1 lines-clamp leading-relaxed">
              {activeTab === 'building-profile' 
                ? schema.pageSchema.description 
                : `${currentRegion?.title} outputs dynamically generated from your active building coefficients, local utility peak indexes, and satellite exposures.`}
            </p>
          </Card>

          {/* Active compiled fields Region */}
          {activeTab === 'map-view' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
              <div className="bg-slate-900 border border-slate-800 text-white p-4 rounded-xl shadow-xs flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                  Portfolio Size
                </span>
                <span className="text-xl font-black font-mono mt-1 text-emerald-400">
                  05
                </span>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-none">
                  Assets Registered
                </p>
              </div>

              <div className="bg-white p-4 border border-slate-150 rounded-xl shadow-xs flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-450 tracking-wider">
                  Average Efficiency
                </span>
                <span className="text-xl font-black font-mono mt-1 text-slate-800">
                  {Math.round(mockBuildings.reduce((sum, b) => sum + b.energyEfficiencyScore, 0) / mockBuildings.length)}/100
                </span>
                <p className="text-[10px] text-amber-500 mt-0.5 font-bold leading-none">
                  Target: 85+ (Needs Trim)
                </p>
              </div>

              <div className="bg-white p-4 border border-slate-150 rounded-xl shadow-xs flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-450 tracking-wider">
                  Total Monthly Savings
                </span>
                <span className="text-xl font-black font-mono mt-1 text-emerald-600">
                  ${mockBuildings.reduce((sum, b) => sum + b.estimatedMonthlySavings, 0).toLocaleString()}
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
                  Utility Target Offset
                </p>
              </div>

              <div className="bg-white p-4 border border-slate-150 rounded-xl shadow-xs flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-450 tracking-wider">
                  Critical Facilities
                </span>
                <span className="text-xl font-black font-mono mt-1 text-rose-500 animate-pulse">
                  0{mockBuildings.filter(b => b.energyEfficiencyScore < 50).length}
                </span>
                <p className="text-[10px] text-rose-500 mt-0.5 font-bold leading-none">
                  HVAC Replacement Alert
                </p>
              </div>
            </div>
          )}

          {currentRegion && (
            <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs animate-fade-in animate-duration-200">
              <RuntimeRegion
                region={currentRegion}
                state={appState}
                onFieldChange={handleFieldChange}
                isLoading={isCalculating || isRefreshingEnv || isGeneratingRecommendations}
              />
            </div>
          )}

          {/* Bottom actions bar schemas */}
          <Card className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-150 block-print">
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">
                Command Station actions
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium leading-none">
                Trigger state machine actions to generate real-time metrics
              </p>
            </div>
            
            <ActionRenderer
              actions={schema.actions}
              onTriggerAction={handleTriggerAction}
              isLoading={{
                "calculate-savings": isCalculating,
                "refresh-satellite-data": isRefreshingEnv,
                "generate-ai-recommendations": isGeneratingRecommendations,
                "export-report": isExporting
              }}
            />
          </Card>
        </div>
      </main>

      {/* Clean elegant humbler corporate bottom footer mark */}
      <footer className="bg-white border-t border-slate-150 py-6 text-center text-[10px] text-slate-400 uppercase tracking-widest block-print">
        <p>© 2026 EnerVision AI Inc. All Rights Reserved. Full-Stack B2B Climate Optimization.</p>
      </footer>
    </div>
  );
}

export default RuntimePageRenderer;
