import { Card } from '../ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

interface AllocationData {
  name: string;
  value: number;
  color: string;
}

interface PortfolioAllocationProps {
  assetAllocation: AllocationData[];
  sectorAllocation: AllocationData[];
}

export function PortfolioAllocation({ assetAllocation, sectorAllocation }: PortfolioAllocationProps) {
  
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
    if (percent < 0.05) return null;
    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="12" fontWeight="bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card className="p-6 h-[400px] flex flex-col">
      <h3 className="text-xl font-bold text-[var(--text-color)] mb-4">Allocation</h3>
      
      <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
        
        {/* Asset Allocation */}
        <div className="flex-1 flex flex-col">
          <h4 className="text-sm font-semibold text-[var(--text-secondary)] mb-2 text-center">Asset Class</h4>
          <div className="flex-1 min-h-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assetAllocation}
                  cx="50%"
                  cy="50%"
                  innerRadius="40%"
                  outerRadius="80%"
                  paddingAngle={5}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  stroke="none"
                >
                  {assetAllocation.map((entry, i) => (
                    <Cell key={`cell-${i}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Value']}
                  contentStyle={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-color)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
            {assetAllocation.map(item => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[var(--text-secondary)] truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px bg-[var(--border-color)]"></div>
        <div className="md:hidden h-px bg-[var(--border-color)] w-full"></div>

        {/* Sector Allocation */}
        <div className="flex-1 flex flex-col">
          <h4 className="text-sm font-semibold text-[var(--text-secondary)] mb-2 text-center">Sector</h4>
          <div className="flex-1 min-h-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sectorAllocation}
                  cx="50%"
                  cy="50%"
                  innerRadius="40%"
                  outerRadius="80%"
                  paddingAngle={5}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  stroke="none"
                >
                  {sectorAllocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Value']}
                  contentStyle={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-color)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
            {sectorAllocation.map(item => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[var(--text-secondary)] truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Card>
  );
}
