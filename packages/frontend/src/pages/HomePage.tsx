export function HomePage() {
  return (
    <div className="px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Bem-vindo ao Zenb ERP
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Sistema de gestão empresarial moderno, desenvolvido para pequenas e médias empresas brasileiras.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Gestão Financeira
            </h3>
            <p className="text-gray-600">
              Controle completo das finanças da sua empresa com relatórios detalhados.
            </p>
          </div>
          
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Controle de Estoque
            </h3>
            <p className="text-gray-600">
              Gerencie seu inventário com precisão e otimize seus recursos.
            </p>
          </div>
          
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Relatórios Inteligentes
            </h3>
            <p className="text-gray-600">
              Dashboards e relatórios que ajudam na tomada de decisões estratégicas.
            </p>
          </div>
        </div>
        
        <div className="mt-12">
          <button className="btn-primary px-8 py-3 text-lg">
            Acessar Sistema
          </button>
        </div>
      </div>
    </div>
  )
}