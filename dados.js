// ORÇAMENTO DO PROJETO CORRIDAS: este é o único lugar onde os valores ficam.
// Mudou um preço aqui? A apresentação se atualiza sozinha.
// Para atualizar também a planilha Excel: python gerar-planilha.py
//
// "tipo": "pessoa" = valor por participante | "fixo" = valor total da prova
// "v": valores para 500, 700 e 1000 participantes
// "circ": economia estimada quando a prova faz parte de um circuito (0.10 = 10%)
const DADOS = {
  "portes": [500, 700, 1000],
  "reserva": 0.05,
  "gestao": 0.10,
  "circuito": { "etapas": 4, "custoComum": 16000 },
  "inscricoes": [0, 49, 89, 129],
  "pagantes": 0.90,
  "grupos": [
    { "nome": "Kit e atendimento ao corredor", "itens": [
      { "nome": "Camiseta esportiva personalizada", "tipo": "pessoa", "v": [32, 30, 28], "circ": 0.08 },
      { "nome": "Medalha de participação em metal", "tipo": "pessoa", "v": [14, 13, 12], "circ": 0.12 },
      { "nome": "Número de peito e alfinetes", "tipo": "pessoa", "v": [2.5, 2.3, 2], "circ": 0.10 },
      { "nome": "Sacochila do kit", "tipo": "pessoa", "v": [9, 8.5, 8], "circ": 0.10 },
      { "nome": "Água, frutas e lanche pós-prova", "tipo": "pessoa", "v": [12, 11.5, 11], "circ": 0 },
      { "nome": "Cronometragem com chip e resultados", "tipo": "pessoa", "v": [12, 11, 10], "circ": 0.10 }
    ]},
    { "nome": "Estrutura da arena", "itens": [
      { "nome": "Pórtico de largada e chegada, grades e cones", "tipo": "fixo", "v": [6000, 7000, 8500], "circ": 0.10 },
      { "nome": "Tendas, mesas e guarda-volumes", "tipo": "fixo", "v": [5000, 6500, 8500], "circ": 0.10 },
      { "nome": "Palco, som e locutor", "tipo": "fixo", "v": [4500, 5000, 6500], "circ": 0.10 },
      { "nome": "Banheiros químicos (8, 10 e 14 unidades)", "tipo": "fixo", "v": [2000, 2500, 3500], "circ": 0 },
      { "nome": "Gerador e energia", "tipo": "fixo", "v": [2000, 2000, 2800], "circ": 0 },
      { "nome": "Comunicação visual e placas de percurso", "tipo": "fixo", "v": [5000, 5500, 7000], "circ": 0.35 }
    ]},
    { "nome": "Saúde e segurança", "itens": [
      { "nome": "Ambulâncias com equipe", "tipo": "fixo", "v": [5600, 5600, 7400], "circ": 0 },
      { "nome": "Médico responsável e posto de atendimento", "tipo": "fixo", "v": [2500, 2500, 3500], "circ": 0 },
      { "nome": "Seguro dos atletas e responsabilidade civil", "tipo": "fixo", "v": [2500, 2900, 3500], "circ": 0 },
      { "nome": "Seguranças e orientadores de trânsito", "tipo": "fixo", "v": [4000, 5000, 6500], "circ": 0 }
    ]},
    { "nome": "Licenças e parte técnica", "itens": [
      { "nome": "Federação, medição do percurso e arbitragem", "tipo": "fixo", "v": [5000, 5500, 6500], "circ": 0 },
      { "nome": "Alvará, trânsito e bombeiros", "tipo": "fixo", "v": [4000, 4500, 5500], "circ": 0 },
      { "nome": "Direitos autorais de música (ECAD)", "tipo": "fixo", "v": [800, 1000, 1300], "circ": 0 }
    ]},
    { "nome": "Equipe, divulgação e premiação", "itens": [
      { "nome": "Equipe de apoio (35, 45 e 60 pessoas)", "tipo": "fixo", "v": [5250, 6750, 9000], "circ": 0 },
      { "nome": "Direção técnica da prova", "tipo": "fixo", "v": [5000, 5500, 6500], "circ": 0.25 },
      { "nome": "Site de inscrição e divulgação", "tipo": "fixo", "v": [2500, 3000, 4000], "circ": 0.40 },
      { "nome": "Fotografia e vídeo", "tipo": "fixo", "v": [3000, 3500, 4500], "circ": 0.10 },
      { "nome": "Troféus", "tipo": "fixo", "v": [2000, 2000, 2500], "circ": 0 },
      { "nome": "Limpeza e coleta de lixo", "tipo": "fixo", "v": [1500, 1800, 2400], "circ": 0 }
    ]}
  ]
};
