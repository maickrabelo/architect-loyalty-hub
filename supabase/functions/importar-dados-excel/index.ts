const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rotina descontinuada: a carga antiga apagava vendas operacionais e recriava
// empresas e profissionais. O bloqueio no servidor impede execuções inclusive
// por versões já publicadas que ainda exibam o botão antigo.
Deno.serve((req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  return new Response(
    JSON.stringify({
      error: "Esta importação foi descontinuada para preservar os dados operacionais.",
    }),
    {
      status: 410,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    },
  );
});
