/* ============================================================
   FONTE UNICA DE DADOS
   REGRA: nada de informacao inventada. Somente dados reais e
   verificaveis. LinkedIn e GitHub sao as fontes de verdade.
   ============================================================ */
window.PROFILE = {
  // ----- IDENTIFICACAO -----
  name: "Sulivan Leite",
  avatar: "./assets/images/my-avatar.png",
  birthdate: "1991-06-26",
  email: "sulivan.leite@jogatinando.com.br",
  phone: "+55 (15) 99845-4136",
  site: "https://www.jogatinando.com.br/",

  // ----- FONTES DE VERDADE -----
  integrations: {
    github: {
      user: "kazuyabr",
      profileUrl: "https://github.com/kazuyabr",
      userApiUrl: "https://api.github.com/users/kazuyabr",
      reposApiUrl: "https://api.github.com/users/kazuyabr/repos?sort=updated&per_page=100",
      pagesBase: "https://kazuyabr.github.io"
    },
    linkedin: {
      profileUrl: "https://linkedin.com/in/sulivan-leite",
      activityUrl: "https://www.linkedin.com/in/sulivan-leite/recent-activity/all/"
    }
  },

  // ----- REDES -----
  socials: [
    { key: "github", icon: "logo-github", url: "https://github.com/kazuyabr" },
    { key: "linkedin", icon: "logo-linkedin", url: "https://linkedin.com/in/sulivan-leite" },
    { key: "site", icon: "globe-outline", url: "https://www.jogatinando.com.br/" },
    { key: "x", icon: "logo-twitter", url: "https://x.com/jogatinando" },
    { key: "instagram", icon: "logo-instagram", url: "https://instagram.com/jogatinandooficial" },
    { key: "facebook", icon: "logo-facebook", url: "https://www.facebook.com/sulivan.leite" }
  ]
};
