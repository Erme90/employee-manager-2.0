import { useState, useEffect } from 'react';
import axios from 'axios';
// Adicione DollarSign, TrendingUp e Users (se ainda não tiver)
import { User, Plus, Trash2, Edit, X, Save, Search, DollarSign, TrendingUp, Users } from 'lucide-react';

function App() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [idEdicao, setIdEdicao] = useState(null);
  
  // NOVO: Estado para a busca
  const [busca, setBusca] = useState('');

  // Dados do Formulário
  const [novoFunc, setNovoFunc] = useState({
    nome: '',
    email: '',
    cargo: '',
    salario: '',
    departamento_id: 1
  });

  // Lista de Cargos (Seu Dropdown)
  const opcoesCargos = [
    "Estagiário", 
    "Desenv. Junior", 
    "Desenv. Pleno", 
    "Desenv. Sênior", 
    "Gerente", 
    "Analista", 
    "QA", 
    "DevOps",
    "Suporte",
    "Analista de RH",
    "Analista Financeiro",
    "Diretor de TI",
  ];

  // Função para formatar dinheiro (R$)
  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/funcionarios');
      setFuncionarios(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    }
  };

  // LÓGICA DO FILTRO DE BUSCA
  const funcionariosFiltrados = funcionarios.filter((func) => 
    func.nome.toLowerCase().includes(busca.toLowerCase()) || 
    func.cargo.toLowerCase().includes(busca.toLowerCase())
  );

  const salvarFuncionario = async (e) => {
    e.preventDefault();
    const dadosFuncionario = {
      ...novoFunc,
      salario: parseFloat(novoFunc.salario)
    };

    try {
      if (idEdicao) {
        await axios.put(`http://127.0.0.1:8000/funcionarios/${idEdicao}`, dadosFuncionario);
        alert("Funcionário atualizado com sucesso!");
      } else {
        await axios.post('http://127.0.0.1:8000/funcionarios', dadosFuncionario);
        alert("Funcionário cadastrado com sucesso!");
      }
      
      setModalAberto(false);
      setNovoFunc({ nome: '', email: '', cargo: '', salario: '', departamento_id: 1 });
      setIdEdicao(null);
      carregarDados();
      
    } catch (error) {
      alert("Erro ao salvar! Verifique o console.");
      console.error(error);
    }
  };

  const abrirModalEdicao = (funcionario) => {
    setNovoFunc({
      nome: funcionario.nome,
      email: funcionario.email,
      cargo: funcionario.cargo,
      salario: funcionario.salario,
      departamento_id: funcionario.departamento_id
    });
    setIdEdicao(funcionario.id);
    setModalAberto(true);
  };

  const deletarFuncionario = async (id, nome) => {
    if (!window.confirm(`Tem certeza que deseja excluir ${nome}?`)) {
      return;
    }
    try {
      await axios.delete(`http://127.0.0.1:8000/funcionarios/${id}`);
      carregarDados();
    } catch (error) {
      alert("Erro ao excluir!");
      console.error(error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNovoFunc({ ...novoFunc, [name]: value });
  };

  // --- CÁLCULOS DO DASHBOARD ---
  
  // 1. Total de Funcionários
  const totalFuncionarios = funcionarios.length;

  // 2. Custo Total (Soma todos os salários)
  // acc = acumulador (o valor que vai somando)
  // func = o funcionário da vez
  // 0 = valor inicial da soma
  const totalSalarios = funcionarios.reduce((acc, func) => acc + func.salario, 0);

  // 3. Média Salarial (Evita divisão por zero)
  const mediaSalarial = totalFuncionarios > 0 ? totalSalarios / totalFuncionarios : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      {/* --- DASHBOARD (NOVO) --- */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        
        {/* Cartão 1: Total de Funcionários */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Funcionários</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalFuncionarios}</h3>
          </div>
        </div>

        {/* Cartão 2: Custo Mensal */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Custo Mensal</p>
            <h3 className="text-2xl font-bold text-gray-800">{formatarMoeda(totalSalarios)}</h3>
          </div>
        </div>

        {/* Cartão 3: Média Salarial */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Média Salarial</p>
            <h3 className="text-2xl font-bold text-gray-800">{formatarMoeda(mediaSalarial)}</h3>
          </div>
        </div>

      </div>
      {/* FIM DO DASHBOARD */}
      {/* CABEÇALHO + BUSCA */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Funcionários</h1>
            <p className="text-gray-500">Gerencie sua equipe</p>
          </div>
          <button 
            onClick={() => {
              setNovoFunc({ nome: '', email: '', cargo: '', salario: '', departamento_id: 1 });
              setIdEdicao(null);
              setModalAberto(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-all">
            <Plus size={20} />
            Novo Funcionário
          </button>
        </div>

        {/* INPUT DE BUSCA */}
        <div className="relative">
          <input 
            type="text"
            placeholder="Buscar por nome ou cargo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
          <div className="absolute left-3 top-3.5 text-gray-400">
             <Search size={20} /> 
          </div>
        </div>
      </div>

      {/* TABELA */}
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando dados...</div>
        ) : (
          <>
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="p-4 text-sm font-semibold text-gray-600">Nome</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Cargo</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Salário</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* AQUI MUDOU: Usamos funcionariosFiltrados em vez de funcionarios */}
                {funcionariosFiltrados.map((func) => (
                  <tr key={func.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                          {func.nome.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{func.nome}</p>
                          <p className="text-sm text-gray-500">{func.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-blue-50 text-blue-700 py-1 px-3 rounded-full text-xs font-semibold border border-blue-100">
                        {func.cargo}
                      </span>
                    </td>
                    <td className="p-4 text-gray-700 font-medium">
                      {formatarMoeda(func.salario)}
                    </td>
                    <td className="p-4 flex gap-2">
                      <button 
                        onClick={() => abrirModalEdicao(func)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => deletarFuncionario(func.id, func.nome)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mensagem se a busca não encontrar ninguém */}
            {!loading && funcionariosFiltrados.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">Nenhum funcionário encontrado.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* MODAL */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-800">
                {idEdicao ? 'Editar Funcionário' : 'Novo Funcionário'}
              </h2>
              <button onClick={() => setModalAberto(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={salvarFuncionario} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                <input 
                  name="nome" value={novoFunc.nome} onChange={handleInputChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  name="email" type="email" value={novoFunc.email} onChange={handleInputChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>

              {/* SEU DROPDOWN LINDO */}
              <div className="relative"> 
                <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
                <select 
                    name="cargo" 
                    value={novoFunc.cargo} 
                    onChange={handleInputChange} 
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-gray-700 appearance-none cursor-pointer"
                > 
                    <option value="" disabled>Selecione um cargo...</option>
                    {opcoesCargos.map((cargo, index) => (
                    <option key={index} value={cargo}>{cargo}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 pt-6 text-gray-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                    </svg>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salário</label>
                <input 
                  name="salario" type="number" value={novoFunc.salario} onChange={handleInputChange} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 mt-2">
                <Save size={20} />
                Salvar Funcionário
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;