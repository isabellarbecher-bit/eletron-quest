# ⚡ Eletron Quest - Potencial Elétrico

Um jogo educacional 2D interativo que ensina sobre potencial elétrico e a Lei de Coulomb através da mecânica de puzzle.

## 🎮 Sobre o Jogo

**Eletron Quest** é um jogo onde você posiciona cargas elétricas para guiar um elétron até o alvo. Aprenda sobre:

- **Lei de Coulomb:** A força entre cargas elétricas
- **Potencial Elétrico:** A energia por unidade de carga
- **Atração e Repulsão:** Como cargas de sinais iguais se repelem e opostas se atraem

## 🚀 Características

✅ 3 níveis com dificuldade progressiva
✅ Física realista baseada na Lei de Coulomb
✅ Interface intuitiva e responsiva
✅ Compatível com desktop e mobile
✅ Exibição em tempo real do potencial elétrico
✅ Obstáculos e desafios

## 🎯 Como Jogar

1. Clique em **JOGAR** para começar
2. **Arraste as cargas** (vermelhas e azuis) para posicioná-las
3. Clique em **INICIAR** para começar a simulação
4. **Guie o elétron** (azul) até o **alvo verde**
5. Evite os obstáculos!

## 📋 Controles

- **Mouse:** Arraste as cargas com o mouse
- **Toque:** Arraste as cargas com o dedo (mobile)
- **Botões:** Controle a simulação com os botões na tela

## 🔧 Instalação Local

### Pré-requisitos
- Python 3.x instalado

### Passos

1. Clone ou baixe este repositório
2. Navegue até a pasta do projeto:
   ```bash
   cd eletron-quest-site
   ```
3. Inicie o servidor local:
   ```bash
   python3 -m http.server 5173
   ```
4. Abra seu navegador em `http://localhost:5173`

## 🌐 Hospedagem Online

Este projeto pode ser hospedado em qualquer serviço de hospedagem estática:

- **GitHub Pages:** Faça upload dos arquivos da pasta `public/`
- **Netlify:** Conecte seu repositório GitHub
- **Vercel:** Deploy automático
- **Firebase Hosting:** Hospedagem gratuita do Google
- **Heroku:** Com buildpack estático

### Exemplo com GitHub Pages

1. Crie um repositório no GitHub
2. Faça upload dos arquivos da pasta `public/`
3. Vá em Settings → Pages
4. Selecione a branch `main` e a pasta `public/`
5. Seu site estará disponível em `https://seu-usuario.github.io/eletron-quest`

## 📚 Conceitos Educacionais

### Lei de Coulomb
A força entre duas cargas é proporcional ao produto das cargas e inversamente proporcional ao quadrado da distância:

```
F = k × (q₁ × q₂) / r²
```

Onde:
- **F** = Força elétrica (N)
- **k** = Constante de Coulomb (9 × 10⁹ N·m²/C²)
- **q₁, q₂** = Cargas elétricas (C)
- **r** = Distância entre as cargas (m)

### Potencial Elétrico
O potencial elétrico em um ponto é a energia necessária para trazer uma carga unitária do infinito até esse ponto:

```
V = k × q / r
```

Onde:
- **V** = Potencial elétrico (V)
- **k** = Constante de Coulomb
- **q** = Carga elétrica (C)
- **r** = Distância até a carga (m)

## 🎓 Sugestões de Uso em Sala de Aula

1. **Introdução à Eletrostática:** Use o jogo para motivar alunos
2. **Visualização de Conceitos:** Veja na prática como funcionam as forças elétricas
3. **Resolução de Problemas:** Desafie alunos a completar os níveis
4. **Discussão:** Discuta por que certas posições de cargas funcionam melhor

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estrutura da página
- **CSS3:** Estilização e animações
- **JavaScript (ES6+):** Lógica do jogo e física
- **Canvas API:** Renderização gráfica

## 📝 Estrutura do Projeto

```
eletron-quest-site/
├── public/
│   ├── index.html      # Página principal
│   └── game.js         # Lógica do jogo
├── package.json        # Metadados do projeto
└── README.md          # Este arquivo
```

## 🐛 Troubleshooting

### Os botões não funcionam
- Recarregue a página (F5 ou Ctrl+R)
- Limpe o cache do navegador

### O jogo está lento
- Feche outras abas/programas
- Use um navegador moderno (Chrome, Firefox, Safari, Edge)

### Não consigo arrastar as cargas
- Certifique-se de que a simulação não está rodando
- Tente clicar mais próximo ao centro da carga

## 📞 Suporte

Se encontrar problemas, verifique:
1. Se o navegador é compatível (Chrome, Firefox, Safari, Edge)
2. Se o JavaScript está habilitado
3. Se o servidor está rodando corretamente

## 📄 Licença

Este projeto está sob a licença MIT. Você é livre para usar, modificar e distribuir.

## 🙏 Créditos

Desenvolvido com ❤️ para fins educacionais.

---

**Divirta-se aprendendo sobre potencial elétrico! ⚡**
