const REPO_OWNER = "vitorkrewer";
const REPO_NAME = "magnetares-notes";
const RELEASE_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
const LATEST_RELEASE_PAGE = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
let releaseFetched = false;
let latestVersionTag = "";

// Detecção do idioma da página (<html lang="...">)
const SITE_LANG = (() => {
  const raw = (document.documentElement.lang || "pt-BR").toLowerCase();
  if (raw.startsWith("en")) return "en";
  if (raw.startsWith("es")) return "es";
  return "pt";
})();

const UI_STRINGS = {
  pt: {
    viewOnGithub: (shortLabel) => `Ver ${shortLabel} no GitHub Releases`,
    unavailableMeta: (ver) => `Arquivo ainda não anexado à release ${ver} — selecione outro formato abaixo ou acesse o GitHub`,
    currentVerFallback: "atual",
    alsoAvailable: "Também disponível em: ",
    latestVersion: (ver) => `Versão mais recente: ${ver}`,
    versionPrefix: (ver) => `Versão ${ver}`,
    portableMeta: (ver) => `Versão ${ver} · Portátil (.zip)`,
    winSetupLabel: "Baixar Instalador Windows (Setup .exe)",
    winSetupHero: "Baixar para Windows",
    winSetupNote: "Instalador NSIS completo com atalhos no Menu Iniciar, Área de Trabalho e desinstalador oficial",
    winMsiLabel: "Baixar Instalador Corporativo (.msi)",
    winMsiHero: "Baixar MSI (.msi)",
    winMsiNote: "Pacote Windows Installer (.msi) ideal para implantação corporativa, GPO ou instalação padrão",
    winExeLabel: "Baixar Executável Direto (.exe)",
    winExeHero: "Baixar Executável (.exe)",
    winExeNote: "Executável standalone direto, sem instalador · Dados salvos no perfil do usuário",
    winPortableShort: "Portátil (.zip)",
    winPortableLabel: "Baixar Versão Portátil (Pendrive .zip)",
    winPortableHero: "Baixar Portátil (.zip)",
    winPortableNote: "Ideal para pendrives · Mantém banco e configurações na própria pasta (100% isolado)",
    macLabel: "Baixar para macOS (Universal)",
    macHero: "Baixar para macOS",
    macNote: "macOS 12 Monterey ou superior · Apple Silicon e Intel (.zip)",
    macMeta: "Versão mais recente · Binário Universal",
    linAppLabel: "Baixar AppImage (x64)",
    linAppHero: "Baixar AppImage",
    linAppNote: "Universal para Ubuntu, Fedora, Arch, Debian · Executável sem instalação (.AppImage)",
    linFlatLabel: "Baixar Pacote Flatpak (.flatpak)",
    linFlatHero: "Baixar Flatpak",
    linFlatNote: "Pacote universal Linux (.flatpak)",
    linSnapLabel: "Baixar Pacote Snap (.snap)",
    linSnapHero: "Baixar Snap",
    linSnapNote: "Pacote Snap Linux (.snap)",
    linDebShort: "Pacote .deb",
    linDebLabel: "Baixar Pacote Debian (.deb)",
    linDebHero: "Baixar .deb",
    linDebNote: "Para Ubuntu, Debian, Linux Mint, Pop!_OS e derivados (.deb)",
    linTarShort: "Arquivo .tar.gz",
    linTarLabel: "Baixar Arquivo Tarball (.tar.gz)",
    linTarHero: "Baixar .tar.gz",
    linTarNote: "Binário puro compactado para execução manual (.tar.gz)",
    latest64: (ext) => `Versão mais recente · 64-bit (${ext})`,
  },
  en: {
    viewOnGithub: (shortLabel) => `View ${shortLabel} on GitHub Releases`,
    unavailableMeta: (ver) => `File not yet attached to release ${ver} — choose another format below or visit GitHub`,
    currentVerFallback: "current",
    alsoAvailable: "Also available as: ",
    latestVersion: (ver) => `Latest version: ${ver}`,
    versionPrefix: (ver) => `Version ${ver}`,
    portableMeta: (ver) => `Version ${ver} · Portable (.zip)`,
    winSetupLabel: "Download Windows Installer (Setup .exe)",
    winSetupHero: "Download for Windows",
    winSetupNote: "Full NSIS installer with Start Menu, Desktop shortcuts and official uninstaller",
    winMsiLabel: "Download Enterprise Installer (.msi)",
    winMsiHero: "Download MSI (.msi)",
    winMsiNote: "Windows Installer package (.msi) ideal for enterprise deployment, GPO or standard install",
    winExeLabel: "Download Direct Executable (.exe)",
    winExeHero: "Download Executable (.exe)",
    winExeNote: "Standalone executable, no installer needed · Data stored in your user profile",
    winPortableShort: "Portable (.zip)",
    winPortableLabel: "Download Portable Edition (USB .zip)",
    winPortableHero: "Download Portable (.zip)",
    winPortableNote: "Ideal for USB drives · Keeps database and settings inside its own folder (100% isolated)",
    macLabel: "Download for macOS (Universal)",
    macHero: "Download for macOS",
    macNote: "macOS 12 Monterey or newer · Apple Silicon and Intel (.zip)",
    macMeta: "Latest version · Universal Binary",
    linAppLabel: "Download AppImage (x64)",
    linAppHero: "Download AppImage",
    linAppNote: "Universal for Ubuntu, Fedora, Arch, Debian · Run without installing (.AppImage)",
    linFlatLabel: "Download Flatpak Package (.flatpak)",
    linFlatHero: "Download Flatpak",
    linFlatNote: "Universal Linux package (.flatpak)",
    linSnapLabel: "Download Snap Package (.snap)",
    linSnapHero: "Download Snap",
    linSnapNote: "Linux Snap package (.snap)",
    linDebShort: ".deb Package",
    linDebLabel: "Download Debian Package (.deb)",
    linDebHero: "Download .deb",
    linDebNote: "For Ubuntu, Debian, Linux Mint, Pop!_OS and derivatives (.deb)",
    linTarShort: ".tar.gz Archive",
    linTarLabel: "Download Tarball Archive (.tar.gz)",
    linTarHero: "Download .tar.gz",
    linTarNote: "Compressed standalone binary for manual execution (.tar.gz)",
    latest64: (ext) => `Latest version · 64-bit (${ext})`,
  },
  es: {
    viewOnGithub: (shortLabel) => `Ver ${shortLabel} en GitHub Releases`,
    unavailableMeta: (ver) => `Archivo aún no adjuntado al lanzamiento ${ver} — elige otro formato abajo o visita GitHub`,
    currentVerFallback: "actual",
    alsoAvailable: "También disponible en: ",
    latestVersion: (ver) => `Versión más reciente: ${ver}`,
    versionPrefix: (ver) => `Versión ${ver}`,
    portableMeta: (ver) => `Versión ${ver} · Portátil (.zip)`,
    winSetupLabel: "Descargar Instalador Windows (Setup .exe)",
    winSetupHero: "Descargar para Windows",
    winSetupNote: "Instalador NSIS completo con accesos directos en Menú Inicio, Escritorio y desinstalador oficial",
    winMsiLabel: "Descargar Instalador Corporativo (.msi)",
    winMsiHero: "Descargar MSI (.msi)",
    winMsiNote: "Paquete Windows Installer (.msi) ideal para despliegue corporativo, GPO o instalación estándar",
    winExeLabel: "Descargar Ejecutable Directo (.exe)",
    winExeHero: "Descargar Ejecutable (.exe)",
    winExeNote: "Ejecutable independiente sin instalador · Datos guardados en el perfil de usuario",
    winPortableShort: "Portátil (.zip)",
    winPortableLabel: "Descargar Versión Portátil (USB .zip)",
    winPortableHero: "Descargar Portátil (.zip)",
    winPortableNote: "Ideal para memorias USB · Mantiene base de datos y ajustes en su propia carpeta (100% aislado)",
    macLabel: "Descargar para macOS (Universal)",
    macHero: "Descargar para macOS",
    macNote: "macOS 12 Monterey o superior · Apple Silicon e Intel (.zip)",
    macMeta: "Versión más reciente · Binario Universal",
    linAppLabel: "Descargar AppImage (x64)",
    linAppHero: "Descargar AppImage",
    linAppNote: "Universal para Ubuntu, Fedora, Arch, Debian · Ejecutable sin instalación (.AppImage)",
    linFlatLabel: "Descargar Paquete Flatpak (.flatpak)",
    linFlatHero: "Descargar Flatpak",
    linFlatNote: "Paquete universal Linux (.flatpak)",
    linSnapLabel: "Descargar Paquete Snap (.snap)",
    linSnapHero: "Descargar Snap",
    linSnapNote: "Paquete Snap Linux (.snap)",
    linDebShort: "Paquete .deb",
    linDebLabel: "Descargar Paquete Debian (.deb)",
    linDebHero: "Descargar .deb",
    linDebNote: "Para Ubuntu, Debian, Linux Mint, Pop!_OS y derivados (.deb)",
    linTarShort: "Archivo .tar.gz",
    linTarLabel: "Descargar Archivo Tarball (.tar.gz)",
    linTarHero: "Descargar .tar.gz",
    linTarNote: "Binario comprimido para ejecución manual (.tar.gz)",
    latest64: (ext) => `Versión más reciente · 64-bit (${ext})`,
  },
}[SITE_LANG];

function sanitizeDownloadUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    // fallback
  }
  return LATEST_RELEASE_PAGE;
}

// Configurações padrão com fallback para a página de releases
const DOWNLOADS = {
  windows: {
    label: UI_STRINGS.winSetupLabel,
    heroLabel: UI_STRINGS.winSetupHero,
    note: UI_STRINGS.winSetupNote,
    meta: UI_STRINGS.latest64("Setup .exe"),
    url: LATEST_RELEASE_PAGE,
    selectedFormat: "setup",
    formats: {
      setup: {
        shortLabel: "Setup (.exe)",
        label: UI_STRINGS.winSetupLabel,
        heroLabel: UI_STRINGS.winSetupHero,
        note: UI_STRINGS.winSetupNote,
        meta: UI_STRINGS.latest64("Setup .exe"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      msi: {
        shortLabel: "MSI (.msi)",
        label: UI_STRINGS.winMsiLabel,
        heroLabel: UI_STRINGS.winMsiHero,
        note: UI_STRINGS.winMsiNote,
        meta: UI_STRINGS.latest64(".msi"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      exe: {
        shortLabel: "EXE (.exe)",
        label: UI_STRINGS.winExeLabel,
        heroLabel: UI_STRINGS.winExeHero,
        note: UI_STRINGS.winExeNote,
        meta: UI_STRINGS.latest64(".exe"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      portable: {
        shortLabel: UI_STRINGS.winPortableShort,
        label: UI_STRINGS.winPortableLabel,
        heroLabel: UI_STRINGS.winPortableHero,
        note: UI_STRINGS.winPortableNote,
        meta: UI_STRINGS.latest64(".zip"),
        url: LATEST_RELEASE_PAGE,
        available: false
      }
    }
  },
  macos: {
    label: UI_STRINGS.macLabel,
    heroLabel: UI_STRINGS.macHero,
    note: UI_STRINGS.macNote,
    meta: UI_STRINGS.macMeta,
    url: LATEST_RELEASE_PAGE,
    available: false
  },
  linux: {
    label: UI_STRINGS.linAppLabel,
    heroLabel: UI_STRINGS.linAppHero,
    note: UI_STRINGS.linAppNote,
    meta: UI_STRINGS.latest64(".AppImage"),
    url: LATEST_RELEASE_PAGE,
    selectedFormat: "appimage",
    formats: {
      appimage: {
        shortLabel: "AppImage",
        label: UI_STRINGS.linAppLabel,
        heroLabel: UI_STRINGS.linAppHero,
        note: UI_STRINGS.linAppNote,
        meta: UI_STRINGS.latest64(".AppImage"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      flatpak: {
        shortLabel: "Flatpak",
        label: UI_STRINGS.linFlatLabel,
        heroLabel: UI_STRINGS.linFlatHero,
        note: UI_STRINGS.linFlatNote,
        meta: UI_STRINGS.latest64(".flatpak"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      snap: {
        shortLabel: "Snap",
        label: UI_STRINGS.linSnapLabel,
        heroLabel: UI_STRINGS.linSnapHero,
        note: UI_STRINGS.linSnapNote,
        meta: UI_STRINGS.latest64(".snap"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      deb: {
        shortLabel: UI_STRINGS.linDebShort,
        label: UI_STRINGS.linDebLabel,
        heroLabel: UI_STRINGS.linDebHero,
        note: UI_STRINGS.linDebNote,
        meta: UI_STRINGS.latest64(".deb"),
        url: LATEST_RELEASE_PAGE,
        available: false
      },
      targz: {
        shortLabel: UI_STRINGS.linTarShort,
        label: UI_STRINGS.linTarLabel,
        heroLabel: UI_STRINGS.linTarHero,
        note: UI_STRINGS.linTarNote,
        meta: UI_STRINGS.latest64(".tar.gz"),
        url: LATEST_RELEASE_PAGE,
        available: false
      }
    }
  }
};

// Detecção inteligente de sistema operacional do visitante
function detectUserOS() {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const platform = (window.navigator.platform || "").toLowerCase();

  if (platform.includes("mac") || userAgent.includes("macintosh") || userAgent.includes("mac os")) {
    return "macos";
  }
  if (platform.includes("linux") || userAgent.includes("linux") || userAgent.includes("x11")) {
    return "linux";
  }
  return "windows";
}

const buttons = document.querySelectorAll(".platform");
const downloadLink = document.querySelector("#download-link");
const downloadLabel = document.querySelector("#download-label");
const platformNote = document.querySelector("#platform-note");
const downloadMeta = document.querySelector("#download-meta");
const heroDownloadBtn = document.querySelector("#hero-download-btn");
const heroDownloadText = document.querySelector("#hero-download-text");
const headerVersionBadge = document.querySelector("#header-version-badge");
const windowsFormatsContainer = document.querySelector("#windows-formats");
const linuxFormatsContainer = document.querySelector("#linux-formats");
const downloadAltLinks = document.querySelector("#download-alt-links");
const formatPills = document.querySelectorAll(".format-pill");

function updateDownloadUI(platform) {
  const data = DOWNLOADS[platform];
  if (!data) return;

  buttons.forEach((item) => {
    const isSelected = item.dataset.platform === platform;
    item.classList.toggle("selected", isSelected);
    item.setAttribute("aria-selected", String(isSelected));
  });

  if (platform === "windows" || platform === "linux") {
    const isWindows = platform === "windows";
    if (windowsFormatsContainer) windowsFormatsContainer.style.display = isWindows ? "flex" : "none";
    if (linuxFormatsContainer) linuxFormatsContainer.style.display = isWindows ? "none" : "flex";

    const defaultKey = isWindows ? "setup" : "appimage";
    const fmtKey = data.selectedFormat || defaultKey;
    const fmt = data.formats[fmtKey] || data.formats[defaultKey];

    formatPills.forEach((pill) => {
      if (pill.dataset.platformTarget === platform) {
        pill.classList.toggle("active", pill.dataset.format === fmtKey);
      }
    });

    const isUnavailable = releaseFetched && !fmt.available;
    if (downloadLink) downloadLink.href = sanitizeDownloadUrl(fmt.url);
    if (downloadLabel) {
      downloadLabel.textContent = isUnavailable
        ? UI_STRINGS.viewOnGithub(fmt.shortLabel)
        : fmt.label;
    }
    if (platformNote) platformNote.textContent = fmt.note;
    if (downloadMeta) {
      downloadMeta.textContent = isUnavailable
        ? UI_STRINGS.unavailableMeta(latestVersionTag || UI_STRINGS.currentVerFallback)
        : fmt.meta;
    }

    if (heroDownloadBtn) heroDownloadBtn.href = sanitizeDownloadUrl(fmt.url);
    if (heroDownloadText) heroDownloadText.textContent = fmt.heroLabel;

    if (downloadAltLinks) {
      const altKeys = Object.keys(data.formats).filter((key) => {
        if (key === fmtKey) return false;
        const item = data.formats[key];
        return releaseFetched ? item.available : true;
      });
      downloadAltLinks.textContent = "";
      if (altKeys.length > 0) {
        const wrapper = document.createElement("span");
        wrapper.appendChild(document.createTextNode(UI_STRINGS.alsoAvailable));
        altKeys.forEach((key, idx) => {
          if (idx > 0) wrapper.appendChild(document.createTextNode(" · "));
          const item = data.formats[key];
          const a = document.createElement("a");
          a.href = sanitizeDownloadUrl(item.url);
          a.textContent = item.shortLabel;
          wrapper.appendChild(a);
        });
        downloadAltLinks.appendChild(wrapper);
      }
    }
  } else {
    if (windowsFormatsContainer) windowsFormatsContainer.style.display = "none";
    if (linuxFormatsContainer) linuxFormatsContainer.style.display = "none";
    if (downloadAltLinks) downloadAltLinks.innerHTML = "";

    if (downloadLink) downloadLink.href = data.url;
    if (downloadLabel) downloadLabel.textContent = data.label;
    if (platformNote) platformNote.textContent = data.note;
    if (downloadMeta) downloadMeta.textContent = data.meta;

    if (heroDownloadBtn) heroDownloadBtn.href = data.url;
    if (heroDownloadText) heroDownloadText.textContent = data.heroLabel;
  }
}

if (buttons.length > 0) {
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const platform = button.dataset.platform;
      updateDownloadUI(platform);
    });
  });
}

if (formatPills.length > 0) {
  formatPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const targetPlatform = pill.dataset.platformTarget || "linux";
      if (DOWNLOADS[targetPlatform] && DOWNLOADS[targetPlatform].formats) {
        DOWNLOADS[targetPlatform].selectedFormat = pill.dataset.format;
        updateDownloadUI(targetPlatform);
      }
    });
  });
}

// Inicializa com o SO detectado
const initialOS = detectUserOS();
updateDownloadUI(initialOS);

// Busca dinamicamente os links diretos de download da última Release do GitHub
async function fetchLatestRelease() {
  try {
    const res = await fetch(RELEASE_API);
    if (!res.ok) return;
    const data = await res.json();
    const version = data.tag_name || "v2.1.0";
    const assets = data.assets || [];
    latestVersionTag = version;
    releaseFetched = true;

    if (headerVersionBadge) {
      headerVersionBadge.textContent = version;
    }

    document.querySelectorAll(".drawer-version-tag").forEach((el) => {
      el.textContent = UI_STRINGS.latestVersion(version);
    });

    const versionPill = document.querySelector("#hero-version-text");
    if (versionPill) {
      versionPill.textContent = `Magnetares Notes ${version} · 100% Local-First`;
    }

    assets.forEach((asset) => {
      const name = asset.name.toLowerCase();
      const downloadUrl = sanitizeDownloadUrl(asset.browser_download_url);

      if (name.includes("portable") && name.endsWith(".zip") && name.includes("windows")) {
        DOWNLOADS.windows.formats.portable.url = downloadUrl;
        DOWNLOADS.windows.formats.portable.meta = UI_STRINGS.portableMeta(version);
        DOWNLOADS.windows.formats.portable.available = true;
      } else if (name.includes("setup") && name.endsWith(".exe")) {
        DOWNLOADS.windows.formats.setup.url = downloadUrl;
        DOWNLOADS.windows.formats.setup.meta = `${UI_STRINGS.versionPrefix(version)} · Setup NSIS (.exe)`;
        DOWNLOADS.windows.formats.setup.available = true;
        DOWNLOADS.windows.url = downloadUrl;
      } else if (name.endsWith(".msi")) {
        DOWNLOADS.windows.formats.msi.url = downloadUrl;
        DOWNLOADS.windows.formats.msi.meta = `${UI_STRINGS.versionPrefix(version)} · Windows Installer (.msi)`;
        DOWNLOADS.windows.formats.msi.available = true;
      } else if (name.includes("windows") && name.endsWith(".exe")) {
        DOWNLOADS.windows.formats.exe.url = downloadUrl;
        DOWNLOADS.windows.formats.exe.meta = `${UI_STRINGS.versionPrefix(version)} · x64 (.exe)`;
        DOWNLOADS.windows.formats.exe.available = true;
      } else if (name.includes("macos") || name.includes("darwin") || (name.endsWith(".zip") && !name.includes("portable"))) {
        DOWNLOADS.macos.url = downloadUrl;
        DOWNLOADS.macos.meta = `${UI_STRINGS.versionPrefix(version)} · Universal (.zip)`;
        DOWNLOADS.macos.available = true;
      } else if (name.endsWith(".appimage")) {
        DOWNLOADS.linux.formats.appimage.url = downloadUrl;
        DOWNLOADS.linux.formats.appimage.meta = `${UI_STRINGS.versionPrefix(version)} · x64 (.AppImage)`;
        DOWNLOADS.linux.formats.appimage.available = true;
      } else if (name.endsWith(".flatpak")) {
        DOWNLOADS.linux.formats.flatpak.url = downloadUrl;
        DOWNLOADS.linux.formats.flatpak.meta = `${UI_STRINGS.versionPrefix(version)} · x64 (.flatpak)`;
        DOWNLOADS.linux.formats.flatpak.available = true;
      } else if (name.endsWith(".snap")) {
        DOWNLOADS.linux.formats.snap.url = downloadUrl;
        DOWNLOADS.linux.formats.snap.meta = `${UI_STRINGS.versionPrefix(version)} · x64 (.snap)`;
        DOWNLOADS.linux.formats.snap.available = true;
      } else if (name.endsWith(".deb")) {
        DOWNLOADS.linux.formats.deb.url = downloadUrl;
        DOWNLOADS.linux.formats.deb.meta = `${UI_STRINGS.versionPrefix(version)} · x64 (.deb)`;
        DOWNLOADS.linux.formats.deb.available = true;
      } else if (name.endsWith(".tar.gz")) {
        DOWNLOADS.linux.formats.targz.url = downloadUrl;
        DOWNLOADS.linux.formats.targz.meta = `${UI_STRINGS.versionPrefix(version)} · x64 (.tar.gz)`;
        DOWNLOADS.linux.formats.targz.available = true;
      }
    });

    // Fallback automático caso o formato padrão (ex: Setup .exe ou .msi) não exista na release publicada
    const winFmt = DOWNLOADS.windows.formats[DOWNLOADS.windows.selectedFormat];
    if (!winFmt || !winFmt.available) {
      const firstWin = ["setup", "msi", "exe", "portable"].find((k) => DOWNLOADS.windows.formats[k].available);
      if (firstWin) {
        DOWNLOADS.windows.selectedFormat = firstWin;
      }
    }

    const linFmt = DOWNLOADS.linux.formats[DOWNLOADS.linux.selectedFormat];
    if (!linFmt || !linFmt.available) {
      const firstLin = ["appimage", "deb", "targz", "flatpak", "snap"].find((k) => DOWNLOADS.linux.formats[k].available);
      if (firstLin) {
        DOWNLOADS.linux.selectedFormat = firstLin;
      }
    }

    const activeBtn = document.querySelector(".platform.selected");
    const activePlatform = activeBtn ? activeBtn.dataset.platform : initialOS;
    updateDownloadUI(activePlatform);
  } catch (err) {
    console.warn("Usando fallback de release estática.", err);
  }
}

fetchLatestRelease();

// Ano dinâmico no rodapé
const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Modal Lightbox para visualização de screenshots
const galleryCards = document.querySelectorAll(".screenshot-card, .preview-thumb");
const modal = document.querySelector("#screenshot-modal");
const modalImg = document.querySelector("#modal-img");
const modalTitle = document.querySelector("#modal-title");
const modalDesc = document.querySelector("#modal-desc");
const modalClose = document.querySelector("#modal-close");

if (galleryCards.length > 0 && modal) {
  galleryCards.forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const title = card.querySelector("h3, h4") ? card.querySelector("h3, h4").textContent : "Screenshot";
      const desc = card.querySelector("p") ? card.querySelector("p").textContent : "";
      
      if (img && img.src) {
        modalImg.src = img.src;
        modalImg.alt = title;
      }
      if (modalTitle) modalTitle.textContent = title;
      if (modalDesc) modalDesc.textContent = desc;

      modal.classList.add("active");
      modal.setAttribute("aria-hidden", "false");
    });
  });

  const closeModal = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  };

  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });
}

// Botão flutuante para voltar ao topo com animação suave
const scrollTopBtn = document.querySelector("#scroll-top-btn");
if (scrollTopBtn) {
  let isTicking = false;

  window.addEventListener("scroll", () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 350) {
          scrollTopBtn.classList.add("visible");
        } else {
          scrollTopBtn.classList.remove("visible");
        }
        isTicking = false;
      });
      isTicking = true;
    }
  }, { passive: true });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

// Menu Hambúrguer e Drawer Mobile Dinâmico
function initMobileMenu() {
  const toggleBtn = document.querySelector("#mobile-menu-toggle");
  const drawer = document.querySelector("#mobile-nav-drawer");
  const overlay = document.querySelector("#mobile-drawer-overlay");

  if (!toggleBtn || !drawer) return;

  function openMenu() {
    toggleBtn.classList.add("active");
    toggleBtn.setAttribute("aria-expanded", "true");
    drawer.classList.add("active");
    drawer.setAttribute("aria-hidden", "false");
    if (overlay) overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    toggleBtn.classList.remove("active");
    toggleBtn.setAttribute("aria-expanded", "false");
    drawer.classList.remove("active");
    drawer.setAttribute("aria-hidden", "true");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = drawer.classList.contains("active");
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (overlay) {
    overlay.addEventListener("click", closeMenu);
  }

  // Fecha o drawer ao clicar em qualquer link de navegação
  const drawerLinks = drawer.querySelectorAll("a");
  drawerLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("active")) {
      closeMenu();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMobileMenu);
} else {
  initMobileMenu();
}

// Transições suaves + prefetch leve em links internos HTML
(function initSmoothTransitions() {
  const prefetched = new Set();
  const isInternalHtml = (a) => {
    if (!a || !a.href) return false;
    if (a.target === "_blank" || a.hasAttribute("download")) return false;
    const raw = a.getAttribute("href") || "";
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("javascript:")) return false;
    if (/\.(pdf|png|jpe?g|webp|gif|svg|zip|exe|msi|AppImage|deb|flatpak|snap|gz|docx|md|xml|json)$/i.test(a.pathname)) return false;
    try {
      const u = new URL(a.href, window.location.href);
      return u.origin === window.location.origin;
    } catch {
      return false;
    }
  };

  document.addEventListener("pointerenter", (e) => {
    const a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || !isInternalHtml(a) || prefetched.has(a.href)) return;
    prefetched.add(a.href);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "document";
    link.href = a.href;
    document.head.appendChild(link);
  }, true);

  const supportsVT = typeof CSS !== "undefined" && CSS.supports && CSS.supports("view-transition-name", "site-main");
  if (!supportsVT) {
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!isInternalHtml(a) || a.href === window.location.href) return;
      e.preventDefault();
      document.documentElement.classList.add("mn-page-leaving");
      const target = a.href;
      setTimeout(() => { window.location.href = target; }, 140);
    });
    window.addEventListener("pageshow", () => {
      document.documentElement.classList.remove("mn-page-leaving");
    });
  }
})();

// Persiste preferência manual de idioma ao clicar no seletor PT | EN | ES
(function () {
  document.addEventListener("click", (e) => {
    const link = e.target && e.target.closest ? e.target.closest(".lang-switcher a, .mobile-lang-switcher a") : null;
    if (!link) return;
    const chosen = (link.getAttribute("lang") || link.getAttribute("hreflang") || "").trim();
    if (chosen) {
      try {
        window.localStorage.setItem("magnetares:site-lang", chosen);
      } catch {
        // ignore storage errors
      }
    }
  }, true);
})();