import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList } from 'recharts';
import { TrendingUp, Users, BookOpen, BarChart3, Calendar, ArrowRight, Lightbulb, Target, TrendingDown, Award, Rocket, Zap } from 'lucide-react';

// --- Dados Extraídos e Estruturados (BI Educacional) ---

// Cores Oficiais CAEd Adaptadas
const COLORS = {
  pre: '#FBC02D',    // Amarelo/Laranja (Pré-leitores)
  inic: '#C0CA33',   // Verde Lima (Leitor Iniciante)
  flu: '#2E7D32'     // Verde Escuro (Leitor Fluente)
};
const CHART_COLORS = [COLORS.pre, COLORS.inic, COLORS.flu];

// Cálculos Auxiliares
const calcGrowth = (inicial: number, final: number) => {
  return (((final - inicial) / inicial) * 100).toFixed(1);
};

// Dataset 2024
const data2024 = {
  entrada: {
    totalAlunos: 1583,
    ifl: 4.6,
    participacao: 97.4,
    chartData: [
      { name: 'Pré-Leitores', value: 34.1 },
      { name: 'Leitor Iniciante', value: 20.5 },
      { name: 'Leitor Fluente', value: 45.4 }
    ]
  },
  saida: {
    totalAlunos: 1568,
    ifl: 6.5,
    participacao: 96.9,
    chartData: [
      { name: 'Pré-Leitores', value: 16.6 },
      { name: 'Leitor Iniciante', value: 58.7 },
      { name: 'Leitor Fluente', value: 24.7 }
    ]
  },
  metrics: {
    deltaIFL: 1.9 // 6.5 - 4.6
  }
};

// Dataset 2025
const data2025 = {
  entrada: {
    totalAlunos: 1719,
    ifl: 4.8,
    participacao: 96.4,
    chartData: [
      { name: 'Pré-Leitores', value: 54.9 },
      { name: 'Leitor Iniciante', value: 36.0 },
      { name: 'Leitor Fluente', value: 9.1 }
    ]
  },
  saida: {
    totalAlunos: 1737,
    ifl: 7.2,
    participacao: 98.0,
    chartData: [
      { name: 'Pré-Leitores', value: 15.6 },
      { name: 'Leitor Iniciante', value: 43.6 },
      { name: 'Leitor Fluente', value: 40.8 }
    ]
  },
  specialAnalysis: {
    fluencyExplosion: {
      alunosEntrada: 157, // 9.1% de 1719
      alunosSaida: 708,   // 40.8% de 1737
      growth: 350.9       // Calculado
    },
    resgate: {
      preLeitor1Entrada: 5.7,
      preLeitor1Saida: 0.8
    }
  },
  metrics: {
    deltaIFL: 2.4 // 7.2 - 4.8
  }
};

// Dataset Comparativo (Foco no IFL Saída)
const dataComparativo = [
  {
    name: 'IFL Final',
    '2024': 6.5,
    '2025': 7.2,
  },
  {
    name: 'Delta de Aprendizado (Ganho Ano)',
    '2024': 1.9,
    '2025': 2.4,
  }
];

// --- Componentes ---

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-4 rounded-xl text-base shadow-2xl border border-slate-700">
        <p className="font-bold mb-1 text-lg">{payload[0].name}</p>
        <p>Proporção: <span className="font-bold text-yellow-400 text-xl">{payload[0].value}%</span></p>
      </div>
    );
  }
  return null;
};

// Renderização customizada de Label (Fonte 18 Bold)
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, value }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = outerRadius * 1.25; 
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text 
      x={x} 
      y={y} 
      fill="#1f2937" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'Inter' }}
    >
      {`${value}%`}
    </text>
  );
};

const MetricCard = ({ label, value, sub, icon: Icon, trendColor = "text-green-700", highlight = false }: any) => (
  <div className={`p-6 rounded-2xl border shadow-md flex items-center justify-between transition-transform hover:scale-[1.02] ${highlight ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>
    <div>
      <p className="text-base font-bold text-slate-500 uppercase tracking-wider mb-2">{label}</p>
      <div className="flex flex-col">
        <h4 className="text-4xl font-extrabold text-slate-800">{value}</h4>
        {sub && <span className={`text-base font-bold mt-1 ${trendColor}`}>{sub}</span>}
      </div>
    </div>
    <div className={`p-4 rounded-xl ${highlight ? 'bg-white text-green-700 shadow-sm' : 'bg-slate-100 text-slate-600'}`}>
      <Icon size={32} />
    </div>
  </div>
);

const DonutChart = ({ title, data, totalCenter, centerLabel }: any) => (
  <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md flex flex-col relative h-[600px]">
    <h3 className="text-slate-800 font-bold text-center mb-8 text-2xl">{title}</h3>
    <div className="flex-1 w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={100}
            outerRadius={150}
            paddingAngle={2}
            dataKey="value"
            stroke="white"
            strokeWidth={3}
            label={renderCustomizedLabel}
            labelLine={true}
          >
            {data.map((entry: any, index: number) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="bottom" height={48} iconType="circle" wrapperStyle={{ fontSize: '16px', paddingTop: '24px', fontWeight: 600 }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-16">
        <span className="text-base text-slate-400 font-bold uppercase tracking-widest">{centerLabel}</span>
        <span className="text-5xl font-black text-slate-800">{totalCenter}</span>
      </div>
    </div>
  </div>
);

const FluencyExplosionCard = () => (
  <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-green-50 via-emerald-50 to-white p-8 rounded-3xl border border-green-200 shadow-lg mb-8 relative overflow-hidden">
    <div className="absolute top-0 right-0 p-8 opacity-10">
      <Rocket size={120} className="text-green-600" />
    </div>
    <div className="relative z-10">
      <div className="flex items-center gap-3 mb-4">
         <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider">Análise Especial 2025</span>
         <h3 className="text-2xl font-black text-green-900">A Explosão da Fluência Plena</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
        <div>
           <p className="text-green-800/70 font-semibold mb-1">Diagnóstico Inicial</p>
           <p className="text-3xl font-bold text-slate-600">157 Alunos</p>
           <p className="text-sm text-slate-500 font-medium">(9.1% da Rede)</p>
        </div>
        <div className="mb-2">
           <ArrowRight size={40} className="text-green-500 mx-auto" />
        </div>
        <div>
           <p className="text-green-800/70 font-semibold mb-1">Resultado Final</p>
           <p className="text-5xl font-black text-green-700">708 Alunos</p>
           <p className="text-lg text-green-800 font-bold">(40.8% da Rede)</p>
        </div>
      </div>
      <div className="mt-6 pt-6 border-t border-green-200 flex items-center gap-4">
         <TrendingUp size={32} className="text-green-600" />
         <div>
            <span className="text-3xl font-black text-green-600">+350%</span>
            <span className="ml-2 text-lg text-green-800 font-medium">de crescimento no número absoluto de leitores fluentes.</span>
         </div>
      </div>
    </div>
  </div>
);

const AnnualComparisonChart = () => (
  <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md h-[600px]">
    <h3 className="text-slate-800 font-bold mb-8 flex items-center gap-3 text-2xl">
      <Award size={32} className="text-green-600" />
      Comparativo Histórico: Evolução do IFL e Aceleração (2024 vs 2025)
    </h3>
    <ResponsiveContainer width="100%" height="85%">
      <BarChart data={dataComparativo} margin={{ top: 30, right: 30, left: 20, bottom: 5 }} barSize={100}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 16, fontWeight: 700 }} axisLine={false} tickLine={false} dy={10} />
        <YAxis tick={{ fill: '#374151', fontSize: 16 }} axisLine={false} tickLine={false} />
        <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
        <Legend wrapperStyle={{ fontSize: '16px', paddingTop: '30px' }} />
        <Bar dataKey="2024" name="Ano 2024" fill="#9ca3af" radius={[8, 8, 0, 0]}>
          <LabelList dataKey="2024" position="top" style={{ fontSize: '20px', fontWeight: 'bold', fill: '#374151' }} />
        </Bar>
        <Bar dataKey="2025" name="Ano 2025" fill="#15803d" radius={[8, 8, 0, 0]}>
           <LabelList dataKey="2025" position="top" style={{ fontSize: '20px', fontWeight: 'bold', fill: '#15803d' }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

const PedagogicalEfficiency = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
     {/* Card 1: Crescimento IFL */}
     <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Target size={100} />
        </div>
        <h4 className="font-bold text-slate-500 text-sm uppercase tracking-wider mb-3">Crescimento IFL Final</h4>
        <div className="flex items-end gap-3 mb-4">
           <span className="text-4xl font-black text-slate-800">6.5</span>
           <span className="text-slate-400 mb-2 font-bold text-xl">➔</span>
           <span className="text-4xl font-black text-slate-800">7.2</span>
        </div>
         <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-sm font-bold">
           <TrendingUp size={18} />
           +10.8% de evolução
        </div>
        <p className="text-slate-500 mt-5 text-base leading-relaxed">
          O resultado final da rede municipal expandiu quase <strong>11%</strong> em relação ao patamar alcançado no ano anterior.
        </p>
     </div>

     {/* Card 2: Delta (Eficiência) */}
     <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Zap size={100} />
        </div>
         <h4 className="font-bold text-slate-500 text-sm uppercase tracking-wider mb-3">Aceleração (Delta IFL)</h4>
        <div className="flex items-end gap-3 mb-4">
           <span className="text-4xl font-black text-slate-400">+1.9</span>
           <span className="text-slate-400 mb-2 font-bold text-xl">➔</span>
           <span className="text-4xl font-black text-purple-600">+2.4</span>
        </div>
         <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-1.5 rounded-full text-sm font-bold">
           <Rocket size={18} />
           +26.3% mais eficiente
        </div>
        <p className="text-slate-500 mt-5 text-base leading-relaxed">
          A velocidade de aprendizado em 2025 foi <strong>26.3%</strong> superior à velocidade registrada em 2024.
        </p>
     </div>

     {/* Card 3: Resgate (Existing) */}
     <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Award size={100} />
        </div>
        <h4 className="font-bold text-slate-500 text-sm uppercase tracking-wider mb-3">Taxa de Resgate (Nível 1)</h4>
        <div className="flex items-end gap-3 mb-4">
           <span className="text-4xl font-black text-red-400">5.7%</span>
           <span className="text-slate-400 mb-2 font-bold text-xl">➔</span>
           <span className="text-4xl font-black text-green-600">0.8%</span>
        </div>
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-bold">
           <Target size={18} />
           Erradicação Técnica
        </div>
        <p className="text-slate-500 mt-5 text-base leading-relaxed">
          Redução massiva do analfabetismo funcional severo (Pré-leitor 1) ao final do ciclo.
        </p>
     </div>
  </div>
);

const App = () => {
  const [view, setView] = useState<'2024' | '2025' | 'comparativo'>('2025');

  const renderDashboard = (year: '2024' | '2025') => {
    const data = year === '2024' ? data2024 : data2025;
    
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        {year === '2025' && <FluencyExplosionCard />}

        {/* Métricas Topo */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <MetricCard 
            label={`Avaliados ${year} (Saída)`} 
            value={data.saida.totalAlunos} 
            icon={Users} 
          />
          <MetricCard 
            label="IFL Final" 
            value={data.saida.ifl} 
            sub={`Entrada: ${data.entrada.ifl}`}
            icon={Target} 
            trendColor="text-green-700"
            highlight={true}
          />
          <MetricCard 
            label="Delta de Aprendizado" 
            value={`+${data.metrics.deltaIFL}`}
            sub="Pontos de evolução"
            icon={TrendingUp}
            trendColor="text-green-700"
            highlight={true}
          />
          <MetricCard 
            label="Participação" 
            value={`${data.saida.participacao}%`} 
            icon={Calendar} 
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <DonutChart 
            title={`Diagnóstico Inicial ${year}`} 
            data={data.entrada.chartData} 
            totalCenter={data.entrada.ifl}
            centerLabel="IFL Médio"
          />
          <DonutChart 
            title={`Resultado Final ${year}`} 
            data={data.saida.chartData} 
            totalCenter={data.saida.ifl}
            centerLabel="IFL Médio"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-8 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <BarChart3 className="text-green-700" size={36} />
              BI Educacional Pindamonhangaba
            </h1>
            <p className="text-slate-500 text-lg mt-1 font-medium">Análise Estratégica de Fluência Leitora (2024-2025)</p>
          </div>
          
          {/* Navigation Tabs */}
          <div className="flex bg-slate-100 p-2 rounded-2xl self-start md:self-auto">
            <button 
              onClick={() => setView('2024')}
              className={`px-8 py-3 text-base font-bold rounded-xl transition-all ${view === '2024' ? 'bg-white text-green-800 shadow-md ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Painel 2024
            </button>
            <button 
              onClick={() => setView('2025')}
              className={`px-8 py-3 text-base font-bold rounded-xl transition-all ${view === '2025' ? 'bg-green-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Painel 2025 - Foco em Sucesso
            </button>
            <button 
              onClick={() => setView('comparativo')}
              className={`px-8 py-3 text-base font-bold rounded-xl transition-all ${view === 'comparativo' ? 'bg-white text-purple-700 shadow-md ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Comparativo Histórico
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-12">
        {view === 'comparativo' ? (
          <div className="space-y-10 animate-in fade-in duration-500">
             <AnnualComparisonChart />
             <PedagogicalEfficiency />
          </div>
        ) : (
          renderDashboard(view)
        )}
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
