import { PROPERTY_CATEGORIES } from '@/constant';
import type { FilterProperty } from '@/interface';
import { Button, Select } from 'antd';
import type React from 'react';
import { useState } from 'react';

interface PropertySelectorProps {
  properties: FilterProperty[];
  value: string | undefined;
  onSelect: (key: string, type: FilterProperty['type']) => void;
  loading?: boolean;
}

// 分类 Tab 标签
const CATEGORY_TABS = PROPERTY_CATEGORIES.map((c) => c.label);

// ── 属性选择下拉（搜索 + 分类 Tab） ──────────────────────────────────
const PropertySelector: React.FC<PropertySelectorProps> = ({
  properties,
  value,
  onSelect,
  loading = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('全部');
  const [search, setSearch] = useState('');

  const filtered = properties.filter((p) => {
    const catMatch =
      activeCategory === '全部' ||
      PROPERTY_CATEGORIES.find((c) => c.label === activeCategory)?.value === p.category;
    const searchMatch =
      !search ||
      p.label.toLowerCase().includes(search.toLowerCase()) ||
      p.key.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  const options = filtered.map((p) => ({ label: p.label, value: p.key }));

  const handleChange = (key: string) => {
    const prop = properties.find((p) => p.key === key);
    if (prop) onSelect(prop.key, prop.type);
  };

  return (
    <Select
      size="small"
      value={value || undefined}
      placeholder="选择属性"
      options={options}
      onChange={handleChange}
      loading={loading}
      showSearch
      filterOption={false}
      onSearch={(v) => setSearch(v)}
      onBlur={() => setSearch('')}
      className="w-28"
      styles={{ popup: { root: { minWidth: 220 } } }}
      dropdownRender={(menu) => (
        <div>
          {/* 分类 Tab */}
          <div className="flex border-b border-[#F0F0F0] px-2 pt-1 pb-0">
            {CATEGORY_TABS.map((cat) => (
              <Button
                key={cat}
                type="text"
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setActiveCategory(cat);
                  setSearch('');
                }}
                className={`text-xs px-2 py-0.5 rounded-none border-b-2 cursor-pointer whitespace-nowrap h-auto transition-colors
                  ${
                    activeCategory === cat
                      ? 'border-[#1677FF] text-[#1677FF]'
                      : 'border-transparent text-[#595959] hover:text-[#1677FF]'
                  }`}
              >
                {cat}
              </Button>
            ))}
          </div>
          {menu}
        </div>
      )}
    />
  );
};

export default PropertySelector;
