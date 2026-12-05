# Guitarra Lab

**Site no GitHub Pages:** [Abrir Guitarra Lab](https://leoportogtr86.github.io/guitarra-lab/)

Explorador didático de guitarras em 3D, em português. Modelos: Stratocaster, Telecaster e Les Paul.

## Experiência

Escolha do modelo antes da exploração; rotação, zoom, vistas, foco, seleção de componentes, desmontagem individual e gradual, animação de desmontagem e remontagem, guia de oito passos e tutoriais por componente.

## Organização

- `components/guitar/GuitarLab.tsx`: estado e interface.
- `components/guitar/GuitarScene.tsx`: renderização e interação Three.js.
- `lib/guitar/model.ts`: geometrias e conjuntos móveis.
- `lib/guitar/content.ts`: modelos, tutoriais e sequência guiada.

As geometrias são modelos educativos originais, não arquivos CAD de fábrica. A fiação é esquemática. Não há gravações ou simulação sonora.

O código e a geometria foram verificados, e a compilação de produção passou. A seleção de peças, separação e abertura de tutoriais foram verificadas no navegador. O navegador de teste não oferece WebGL; a renderização 3D foi inspecionada separadamente com as geometrias exportadas. Proporções, cordas retas, perfil do braço, silhuetas, encaixes e texturas foram revisados.

## Como rodar localmente

Requisitos: Node.js 22.13 ou superior e pnpm. A cena requer um navegador com suporte a WebGL.

```bash
pnpm install
pnpm dev
pnpm build
```


[Visitar o site publicado](https://guitarra-lab.leoporto.chatgpt.site)

## Sobre esta cópia

Exportação do código da versão 2 do site. Este repositório não altera nem republica o site hospedado e não inclui credenciais nem dados de produção.
