# Mesa Arcana — Gerenciador de RPG

Projeto independente, em português, para organizar fichas e sessões de RPG. Não é uma cópia do CRIS e não inclui material oficial protegido; a biblioteca começa vazia para você cadastrar os conteúdos que usa na sua mesa.

## Como publicar gratuitamente no GitHub Pages

1. Crie um repositório no GitHub, por exemplo `mesa-arcana`.
2. Envie `index.html`, `styles.css` e `app.js` para a raiz do repositório.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
6. Aguarde a publicação. O GitHub mostrará o endereço do site nessa mesma página.

## Recursos incluídos

- Fichas com atributos, perícias, PV, SAN, PE, armas, itens, habilidades e rituais.
- Cálculo automático de atributo-base + graduação da perícia.
- Cadastro de campanhas e vínculo de personagens pelo nome da campanha.
- Painel do mestre com anotações e visão dos personagens/jogadores.
- Biblioteca personalizável para habilidades, armas, itens, rituais, equipamentos e NPCs.
- Rolagem de dados poliédricos com modificador.
- Ordem de combate com iniciativa e PV.
- Exportação/importação de backup geral e exportação individual de ficha.

## Importante: armazenamento e compartilhamento

Esta primeira versão é estática e salva dados no `localStorage` do navegador. Isso significa que:
- os dados ficam naquele navegador/dispositivo;
- exporte backups regularmente;
- compartilhar ficha gera um arquivo JSON que outra pessoa pode importar;
- o site ainda não sincroniza dados em tempo real entre jogadores.

Para campanhas multiusuário com login, permissões, salas compartilhadas e sincronização entre dispositivos, será necessário conectar um backend (por exemplo, Firebase ou Supabase) e configurar as chaves do projeto. Não publique chaves privadas no repositório.

## Regras e cálculos

A ficha calcula o total exibido de cada perícia como **atributo-base + graduação informada**. Ajuste a fórmula no `app.js` se o sistema da sua mesa usar outra regra (por exemplo, dados extras, treinamento por categoria ou bônus situacionais).
