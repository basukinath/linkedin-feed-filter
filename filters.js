// Expose helpers and defaults on a global to avoid ES module imports in MV3 content scripts/popups
(function(){
  const defaultBlockedKeywords = [
    "motivation", "leaders", "life lesson", "success story", "hustle", "passion", "inspire",
    "dream", "never give up", "rise and grind", "hard work", "cringe", "manifest", "entrepreneurial journey",
    "mindset", "personal growth", "CEO", "entrepreneur"
  ];

  const defaultTechKeywords = [
    "java", "spring boot", "kubernetes", "microservices", "cloud", "elasticsearch", "database", "api", "react", "devops", "ci/cd", "docker", "linux",
    "sre", "full-stack", "distributed", "scalability", "performance", "algorithm", "open source", "hcm", "payroll", "backend", "software"
  ];

  const normalize = (str) => (str || "").toString().toLowerCase();
  const matchesAny = (text, list) => {
    const t = normalize(text);
    return (list || []).some(k => t.includes(normalize(k)));
  };

  // attach to window
  window.LinkedInFilter = {
    defaultBlockedKeywords,
    defaultTechKeywords,
    normalize,
    matchesAny
  };
})();
