import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowUpDown, ArrowUp, ArrowDown, Search, Package, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('productName');
  const [sortOrder, setSortOrder] = useState('asc');
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getProducts({
        search: search || undefined,
        category: category !== 'all' ? category : undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setTotal(data.total || 0);
    } catch {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, [search, category, sortBy, sortOrder]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleClear = async () => {
    try {
      await api.deleteProducts();
      toast.success('All data cleared');
      fetchProducts();
    } catch {
      toast.error('Failed to clear data');
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.exportData('data');
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `glowops-data-${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Export downloaded');
    } catch {
      toast.error('Export failed');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <ArrowUpDown size={13} className="text-slate-400" />;
    return sortOrder === 'asc'
      ? <ArrowUp size={13} className="text-[#0F5B5D]" />
      : <ArrowDown size={13} className="text-[#0F5B5D]" />;
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

  // Empty state
  if (!loading && products.length === 0 && !search && category === 'all') {
    return (
      <div className="animate-fade-in" data-testid="dashboard-page">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Dashboard
            </h2>
            <p className="text-sm text-slate-500 mt-1">Product inventory overview</p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-24 text-center" data-testid="empty-state">
          <div className="w-16 h-16 rounded-sm bg-slate-100 flex items-center justify-center mb-6">
            <Package size={28} strokeWidth={1.4} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            No data uploaded yet
          </h3>
          <p className="text-sm text-slate-500 max-w-md">
            Upload a CSV file through the Data Upload page to see your product inventory here.
          </p>
        </div>
      </div>
    );
  }

  const columns = [
    { key: 'productName', label: 'Product Name' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price' },
    { key: 'sales', label: 'Sales' },
    { key: 'stock', label: 'Stock' },
    { key: 'date', label: 'Date' },
  ];

  return (
    <div className="animate-fade-in" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Dashboard
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {total} product{total !== 1 ? 's' : ''} in inventory
          </p>
        </div>
        {products.length > 0 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="border-slate-200 rounded-sm"
              data-testid="export-data-button"
            >
              <Download size={14} />
              Export CSV
            </Button>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                className="text-[#D93838] border-slate-200 hover:bg-red-50 hover:border-red-200 rounded-sm"
                data-testid="clear-data-button"
              >
                <Trash2 size={14} />
                Clear Data
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-sm border-slate-200 focus:ring-2 focus:ring-[#0F5B5D]/20 focus:border-[#0F5B5D] h-9 text-sm"
            data-testid="search-input"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger
            className="w-48 rounded-sm border-slate-200 h-9 text-sm"
            data-testid="category-filter"
          >
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-sm overflow-hidden" data-testid="products-table">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#F4F4F5] hover:bg-[#F4F4F5]">
              {columns.map(({ key, label }) => (
                <TableHead
                  key={key}
                  onClick={() => handleSort(key)}
                  className="sort-header text-[11px] tracking-[0.1em] uppercase font-semibold text-slate-500 h-10 px-4"
                  data-testid={`sort-${key}`}
                >
                  <span className="flex items-center gap-1.5">
                    {label}
                    <SortIcon field={key} />
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j} className="px-4">
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-sm text-slate-500">
                  No products match your search criteria
                </TableCell>
              </TableRow>
            ) : (
              products.map((product, idx) => (
                <TableRow
                  key={idx}
                  className="hover:bg-slate-50 transition-colors duration-150"
                  data-testid={`product-row-${idx}`}
                >
                  <TableCell className="px-4 py-3 text-sm font-medium text-slate-900">
                    {product.productName}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Badge variant="outline" className="rounded-sm text-[11px] font-medium text-slate-600 border-slate-200 bg-transparent">
                      {product.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3 font-mono text-sm text-slate-800">
                    {formatCurrency(product.price)}
                  </TableCell>
                  <TableCell className="px-4 py-3 font-mono text-sm text-slate-800">
                    {formatCurrency(product.sales)}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <span className={`font-mono text-sm ${product.stock < 20 ? 'text-[#D93838] font-semibold' : 'text-slate-800'}`}>
                      {product.stock}
                    </span>
                    {product.stock < 20 && (
                      <Badge className="ml-2 rounded-sm text-[10px] bg-[#FCECEC] text-[#D93838] border-none hover:bg-[#FCECEC]">
                        Low
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-sm text-slate-600">
                    {product.date}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
