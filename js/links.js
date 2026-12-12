// Status da foto (estilo GitHub) na página Links.
// No desktop a frase abre com hover/foco (só CSS); no celular não existe hover,
// então um toque abre e outro toque (ou tocar fora) fecha.

const statusBadge = document.querySelector(".status-badge");

if (statusBadge) {
    const setOpen = (open) => {
        statusBadge.classList.toggle("open", open);
        statusBadge.setAttribute("aria-expanded", String(open));
    };

    statusBadge.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(!statusBadge.classList.contains("open"));
    });

    document.addEventListener("click", () => setOpen(false));

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
    });
}
