import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Printer, Play, Search, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type RowData = string[];

export default function Settings() {
  const { toast } = useToast();
  
  // Plano de Produção States
  const [planoRaw, setPlanoRaw] = useState("");
  const [opsRaw, setOpsRaw] = useState("");
  const [processedData, setProcessedData] = useState<RowData[]>([]);

  // SD4 States
  const [sd4Raw, setSd4Raw] = useState("");
  const [materialCode, setMaterialCode] = useState("");

  // Constants
  const EXCLUDED_STATUS = ["Comercial", "Expedição", "Logística", "Qualidade", "Finalizada", "N/D"];

  // SD4 Processing
  const processSD4 = useMemo(() => {
    if (!sd4Raw || !materialCode) return { rows: [], totalCozil: 0, totalProinox: 0 };

    const lines = sd4Raw.split("\n").filter(l => l.trim() !== "");
    if (lines.length < 1) return { rows: [], totalCozil: 0, totalProinox: 0 };

    // SD4 Structure (TAB separated):
    // index 1: ARRUMAR (Filtro exato do material)
    // index 4: OP (Origem)
    // index 5: CONCATENA (OP para exibição)
    // index 6: QTD_EMPENHO
    // index 16: STATUS

    let totalCozil = 0;
    let totalProinox = 0;

    const filtered = lines
      .map(line => line.split("\t").map(cell => cell.trim()))
      .filter(cells => {
        const itemCode = cells[1];
        const status = cells[16];
        const isMatch = itemCode === materialCode;
        const isValidStatus = !EXCLUDED_STATUS.includes(status);
        return isMatch && isValidStatus;
      })
      .map(cells => {
        const opDisplay = cells[5] || ""; // CONCATENA
        const opOrigin = cells[4] || ""; // OP para determinar origem
        const qty = parseFloat(cells[6]?.replace(",", ".") || "0");
        const origin = opOrigin.startsWith("05") ? "Proinox" : (opOrigin.startsWith("03") || opOrigin.startsWith("04") ? "Cozil" : "Outro");

        if (origin === "Cozil") totalCozil += qty;
        if (origin === "Proinox") totalProinox += qty;

        return {
          op: opDisplay,
          qty: qty.toString(),
          status: cells[16] || "",
          origin
        };
      });

    return { rows: filtered, totalCozil, totalProinox };
  }, [sd4Raw, materialCode]);

  const useSd4Ops = () => {
    const ops = processSD4.rows.map(r => r.op).join("\n");
    setOpsRaw(ops);
    toast({
      title: "OPs Copiadas",
      description: `${processSD4.rows.length} OPs foram transferidas para o Plano de Produção.`,
    });
  };

  // Plano Processing
  const processPlano = () => {
    const lines = planoRaw.split("\n").filter(l => l.trim() !== "");
    if (lines.length < 1) return;

    const firstLine = lines[0].split("\t");
    const startIndex = (firstLine[0].toLowerCase().includes("pedido") || firstLine[1]?.toLowerCase().includes("op")) ? 1 : 0;
    
    const dataLines = lines.slice(startIndex);
    const ops = opsRaw.split("\n").map(op => op.trim()).filter(op => op !== "");

    const filtered = dataLines
      .map(line => line.split("\t").map(cell => cell.trim()))
      .filter(cells => ops.includes(cells[1])); 

    setProcessedData(filtered);
  };

  const handlePrint = () => {
    window.print();
  };

  const displayHeaders = [
    "Pedido", "OP", "Prog.", "Entrega", "Cliente", 
    "Cód. Prod.", "Setor", "Descrição", "Obs.", "Qtd"
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] font-sans print:bg-white selection:bg-primary/10">
      <div className="print:hidden">
        <Sidebar />
      </div>
      
      <div className="lg:ml-72 min-h-screen flex flex-col">
        <div className="print:hidden">
          <Header />
        </div>

        <main className="flex-1 p-4 md:p-6 overflow-x-hidden print:p-0">
          <div className="max-w-6xl mx-auto space-y-6 print:max-w-none print:space-y-0">
            
            {/* SD4 Section */}
            <Card className="print:hidden border-none shadow-premium bg-white/80 backdrop-blur-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4 flex flex-row items-center justify-between">
                <CardTitle className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Consulta SD4 (Empenho de Materiais)</CardTitle>
                <div className="flex items-center gap-2">
                  <Input 
                    placeholder="Código do Material (ex: 50.12.0046)" 
                    value={materialCode}
                    onChange={(e) => setMaterialCode(e.target.value)}
                    className="h-8 w-64 text-xs rounded-lg border-gray-200"
                  />
                  <Search className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Dados Brutos do SD4 (Excel Copy/Paste)</label>
                  <Textarea 
                    value={sd4Raw}
                    onChange={(e) => setSd4Raw(e.target.value)}
                    className="min-h-[120px] font-mono text-[11px] bg-white border-gray-200 rounded-xl focus-visible:ring-primary resize-none shadow-sm"
                    placeholder="Cole as colunas do SD4 aqui..."
                  />
                </div>

                {processSD4.rows.length > 0 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-primary/5 border border-primary/10 p-3 rounded-xl">
                        <p className="text-[10px] font-black text-primary uppercase mb-1">Total Empenhado COZIL</p>
                        <p className="text-xl font-black text-primary tracking-tight">{processSD4.totalCozil.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Total Empenhado PROINOX</p>
                        <p className="text-xl font-black text-slate-700 tracking-tight">{processSD4.totalProinox.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                      <Table className="w-full text-[10px]">
                        <TableHeader className="bg-slate-50">
                          <TableRow className="hover:bg-transparent h-8 border-b border-gray-200">
                            <TableHead className="text-center font-bold text-slate-800 uppercase tracking-tighter">OP (CONCATENA)</TableHead>
                            <TableHead className="text-center font-bold text-slate-800 uppercase tracking-tighter">QTD_EMPENHO</TableHead>
                            <TableHead className="text-center font-bold text-slate-800 uppercase tracking-tighter">STATUS</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {processSD4.rows.map((row, idx) => (
                            <TableRow key={idx} className="h-8 border-b border-gray-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                              <TableCell className="text-center font-bold text-slate-900">{row.op}</TableCell>
                              <TableCell className="text-center font-medium text-slate-700">{row.qty}</TableCell>
                              <TableCell className="text-center text-slate-500 font-medium">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${row.origin === 'Cozil' ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-600'}`}>
                                  {row.status}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    <Button onClick={useSd4Ops} className="w-full rounded-xl font-black h-11 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200/50 text-xs transform active:scale-[0.98] transition-all">
                      <Copy className="w-3.5 h-3.5 mr-2" />
                      Usar estas OPs no Plano de Produção
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Plano de Produção Section */}
            <Card className="print:hidden border-none shadow-premium bg-white/80 backdrop-blur-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Processamento de Plano de Produção</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Plano de Produção (Excel Copy/Paste)</label>
                    <Textarea 
                      value={planoRaw}
                      onChange={(e) => setPlanoRaw(e.target.value)}
                      className="min-h-[150px] font-mono text-[11px] bg-white border-gray-200 rounded-xl focus-visible:ring-primary resize-none shadow-sm"
                      placeholder="Cole o Plano de Produção aqui..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Ordens de Produção (Filtro Literal)</label>
                    <Textarea 
                      value={opsRaw}
                      onChange={(e) => setOpsRaw(e.target.value)}
                      className="min-h-[150px] font-mono text-[11px] bg-white border-gray-200 rounded-xl focus-visible:ring-primary resize-none shadow-sm"
                      placeholder="Uma OP por linha..."
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button onClick={processPlano} className="rounded-xl font-black px-10 h-11 bg-primary hover:bg-primary/90 transition-all active:scale-[0.98] shadow-lg shadow-primary/20 text-xs">
                    <Play className="w-3.5 h-3.5 mr-2 fill-current" />
                    Processar OPs
                  </Button>
                  <Button onClick={handlePrint} variant="outline" className="rounded-xl font-black px-10 h-11 border-gray-200 hover:bg-gray-50 active:scale-[0.98] text-xs">
                    <Printer className="w-3.5 h-3.5 mr-2" />
                    Imprimir
                  </Button>
                </div>
              </CardContent>
            </Card>

            {processedData.length > 0 && (
              <div className="print-area bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] print:shadow-none print:rounded-none border border-slate-200 print:border-none overflow-hidden">
                <div className="p-0">
                  <Table className="w-full table-fixed border-collapse pcm-table">
                    <TableHeader>
                      <TableRow className="bg-[#f1f5f9] hover:bg-[#f1f5f9] border-b border-slate-300 print:bg-[#f1f5f9] print:border-black">
                        {displayHeaders.map((header, idx) => (
                          <TableHead 
                            key={idx} 
                            className={`
                              h-10 px-2 text-[10px] font-bold text-slate-800 border-r border-slate-300 last:border-r-0 text-center uppercase tracking-tighter
                              ${header === "Descrição" ? "w-[30%]" : ""}
                              ${header === "Cliente" ? "w-[12%]" : ""}
                              ${header === "Pedido" ? "w-[8%]" : ""}
                              ${header === "OP" ? "w-[8%]" : ""}
                              ${header === "Prog." ? "w-[8%]" : ""}
                              ${header === "Entrega" ? "w-[8%]" : ""}
                              ${header === "Cód. Prod." ? "w-[10%]" : ""}
                              ${header === "Setor" ? "w-[8%]" : ""}
                              ${header === "Obs." ? "w-[4%]" : ""}
                              ${header === "Qtd" ? "w-[4%]" : ""}
                            `}
                          >
                            {header}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {processedData.map((row, rowIdx) => (
                        <TableRow key={rowIdx} className="hover:bg-transparent border-b border-slate-200 print:border-black leading-none h-9">
                          {displayHeaders.map((header, colIdx) => {
                            let content = row[colIdx] || "";
                            
                            if (header === "Cliente" && content) {
                              const words = content.split(" ");
                              content = words.length > 3 ? words.slice(0, 3).join(" ") : content;
                            }

                            return (
                              <TableCell 
                                key={colIdx} 
                                className={`
                                  px-2 py-0 text-[10px] text-slate-700 border-r border-slate-200 last:border-r-0 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center
                                  ${header === "Descrição" ? "!text-left" : ""}
                                `}
                              >
                                {content}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .pcm-table td, .pcm-table th {
          font-family: 'Inter', sans-serif !important;
        }
        
        @media print {
          @page {
            size: A4 landscape;
            margin: 5mm;
          }
          body {
            background: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact;
          }
          .lg\\:ml-72 {
            margin-left: 0 !important;
          }
          .print-area {
            width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
          }
          table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
            border: 0.5pt solid #cbd5e1 !important;
          }
          th, td {
            border: 0.5pt solid #cbd5e1 !important;
            padding: 2px 4px !important;
            font-size: 8.5pt !important;
            color: black !important;
            height: 24px !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
          }
          th {
            background-color: #f1f5f9 !important;
            -webkit-print-color-adjust: exact;
            font-weight: bold !important;
            color: #1e293b !important;
            text-align: center !important;
          }
          tr {
            page-break-inside: avoid !important;
          }
        }
      `}} />
    </div>
  );
}
