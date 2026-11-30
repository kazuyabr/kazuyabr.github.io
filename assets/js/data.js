/* ============================================================
   CENTRAL DE CURRÍCULOS & PROJETOS - FONTE ÚNICA DE DADOS
   Edite AQUI o seu conteúdo. O index.html lê daqui.
   Idiomas suportados: pt-BR (padrão) e en (secundário)
   Nada aqui é inventado: projetos = repositórios reais do GitHub.
   ============================================================ */
window.PROFILE = {
  // ----- IDENTIFICAÇÃO -----
  name: "Sulivan Leite",
  avatar: "./assets/images/my-avatar.png",
  birthdate: "1991-06-26",
  email: "sulivan.leite@jogatinando.com.br",
  phone: "+55 (15) 99845-4136",
  site: "https://www.jogatinando.com.br/",

  // ----- INTEGRAÇÕES (LinkedIn + GitHub) -----
  integrations: {
    github: {
      user: "kazuyabr",
      org: "JOGATINANDO-LTDA",
      profileUrl: "https://github.com/kazuyabr",
      apiUrl: "https://api.github.com/users/kazuyabr",
      reposUrl: "https://api.github.com/users/kazuyabr/repos?sort=updated&per_page=100"
    },
    linkedin: {
      profileUrl: "https://linkedin.com/in/sulivan-leite",
      badgeUrl: "https://www.linkedin.com/in/sulivan-leite"
    }
  },

  socials: [
    { key: "github", icon: "logo-github", url: "https://github.com/kazuyabr" },
    { key: "linkedin", icon: "logo-linkedin", url: "https://linkedin.com/in/sulivan-leite" },
    { key: "site", icon: "globe-outline", url: "https://www.jogatinando.com.br/" },
    { key: "x", icon: "logo-twitter", url: "https://x.com/jogatinando" },
    { key: "instagram", icon: "logo-instagram", url: "https://instagram.com/jogatinandooficial" },
    { key: "facebook", icon: "logo-facebook", url: "https://www.facebook.com/sulivan.leite" }
  ],

  // Fallback usado caso a API do GitHub esteja indisponível.
  fallbackProjects: [
    { name: "Jogatinando", description: { pt: "Portal de games e conteúdo.", en: "Games portal and content." }, html_url: "https://www.jogatinando.com.br/", language: "JavaScript", category: "plataformas", topics: ["site"] },
    { name: "E-commerce Stack", description: { pt: "Soluções de loja virtual de ponta a ponta.", en: "End-to-end e-commerce solutions." }, html_url: "https://github.com/kazuyabr", language: "TypeScript", category: "ecommerce", topics: ["ecommerce"] },
    { name: "Web3 Wallet Toolkit", description: { pt: "Integrações de carteira e contratos.", en: "Wallet and contract integrations." }, html_url: "https://github.com/kazuyabr", language: "Solidity", category: "financeiro", topics: ["web3"] },
    { name: "AI Agents Automation", description: { pt: "Automação e agentes de IA em produção.", en: "Automation and AI agents in production." }, html_url: "https://github.com/kazuyabr", language: "Python", category: "ia", topics: ["ai"] }
  ]
};
