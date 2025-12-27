import { useState } from "react";
import "./App.css";

export default function App() {
  const [etapa, setEtapa] = useState("inicio");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [perguntas, setPerguntas] = useState([]);
  const [indexPergunta, setIndexPergunta] = useState(0);
  const [respostasSelecionadas, setRespostasSelecionadas] = useState({});
  const [pontuacao, setPontuacao] = useState(null);

  const iniciarQuestionario = async () => {
    if (!nome || !email) {
      alert("Preencha nome e e-mail");
      return;
    }

    await fetch("http://localhost:3000/respostas/questionario/iniciar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email }),
    });

    const resp = await fetch("http://localhost:3000/perguntas");
    const data = await resp.json();

    setPerguntas(data);
    setIndexPergunta(0);
    setRespostasSelecionadas({});
    setEtapa("questionario");
  };

  const perguntaAtual = perguntas[indexPergunta];

  // 🔹 mover para fora da função responder
  const voltarPergunta = () => {
    if (indexPergunta > 0) {
      setIndexPergunta(indexPergunta - 1);
    }
  };

  const avancarPergunta = () => {
    if (indexPergunta + 1 < perguntas.length) {
      setIndexPergunta(indexPergunta + 1);
    }
  };

  const responder = async () => {
    const respostaSelecionada = respostasSelecionadas[indexPergunta];

    if (!respostaSelecionada) {
      alert("Selecione uma opção!");
      return;
    }

    // próxima pergunta
    if (indexPergunta + 1 < perguntas.length) {
      setIndexPergunta(indexPergunta + 1);
      return;
    }

    // FINAL → envia TODAS as respostas
    const resp = await fetch("http://localhost:3000/respostas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        email,
        respostas: Object.values(respostasSelecionadas), // array de id_opcao
      }),
    });

    const data = await resp.json();
    setPontuacao(data.pontuacao);
    setEtapa("final");
  };

  const handleOptionChange = (id_opcao) => {
    setRespostasSelecionadas((prev) => ({
      ...prev,
      [indexPergunta]: id_opcao,
    }));
  };

  return (
    <div className="container">
      {etapa === "inicio" && (
        <div className="card">
          <h2 className="titulo">QUESTIONÁRIO ONLINE</h2>
          <h3 className="subtitulo">Cadastre-se</h3>

          <input
            className="input"
            placeholder="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button className="botao" onClick={iniciarQuestionario}>
            Iniciar
          </button>
        </div>
      )}

      {etapa === "questionario" && perguntaAtual && (
        <div className="card pergunta">
          <h2 className="titulo">QUESTIONÁRIO A</h2>
          <h3 className="subtitulo">Pergunta {indexPergunta + 1}</h3>

          {perguntaAtual.opcoes.map((opcao) => (
            <label key={opcao.id_opcao} className="opcao">
              <input
                type="radio"
                name={`pergunta-${indexPergunta}`}
                checked={respostasSelecionadas[indexPergunta] === opcao.id_opcao}
                onChange={() => handleOptionChange(opcao.id_opcao)}
              />
              {opcao.descricao}
            </label>
          ))}

          <div className="navegacao">
            <button className="seta" onClick={voltarPergunta}>
              {"<<"}
            </button>

            <button className="botao" onClick={responder}>
              {indexPergunta + 1 === perguntas.length ? "Finalizar" : "Responder"}
            </button>

            <button className="seta" onClick={avancarPergunta}>
              {">>"}
            </button>
          </div>
        </div>
      )}

      {etapa === "final" && (
        <div className="card">
          <h2 className="subtitulo">Parabéns!</h2>
          <p className="p">
            Olá {nome}, sua pontuação foi <strong>{pontuacao}</strong>
          </p>
        </div>
      )}
    </div>
  );
}
