# PH Style — Laura com IA (Netlify)

Este pacote contém a página demonstrativa da PH Style e uma Netlify Function que conecta o chat da Laura à OpenAI Responses API. A chave da API fica exclusivamente no servidor, em variável de ambiente.

## Estrutura

- `index.html` — loja e interface do chat
- `netlify.toml` — configuração de publicação e Functions
- `netlify/functions/chat.mjs` — endpoint seguro `/.netlify/functions/chat`

## Publicar pelo GitHub + Netlify

1. Extraia o ZIP no computador ou no app Arquivos do iPhone.
2. Envie o conteúdo da pasta para a raiz do repositório GitHub `phstyle-laura`. Preserve a pasta `netlify/functions` e o arquivo `netlify.toml`.
3. No Netlify, abra o site e conecte-o ao repositório GitHub `phstyle-laura` (Site configuration / Build & deploy / Continuous deployment, ou Import from Git).
4. Em Site configuration → Environment variables, adicione `OPENAI_API_KEY` com a chave secreta da OpenAI. Nunca coloque a chave no `index.html`, GitHub ou mensagens.
5. Opcionalmente, defina `OPENAI_MODEL` como `gpt-4.1-mini` (esse já é o padrão) e `ALLOWED_ORIGIN` como a URL exata do site, por exemplo `https://phstyle.netlify.app`.
6. Dispare um novo deploy no Netlify.
7. Teste o chat da Laura. A API da OpenAI tem cobrança separada do ChatGPT; configure limites de uso e cobrança na plataforma OpenAI.

## Importante

- Os produtos e preços no prompt são apenas os três itens demonstrativos presentes na página. Atualize o catálogo na função antes de apresentar informações comerciais reais.
- Carrinho e checkout continuam demonstrativos; este pacote não integra pagamento, estoque, frete nem pedidos reais.
- A variável `ALLOWED_ORIGIN` deve corresponder ao domínio publicado. CORS não substitui autenticação, limites de uso ou proteção contra abuso.
- Não compartilhe a chave da API. Se ela já tiver sido exposta, revogue-a e crie outra.
