# Liberar a prévia do ROTA EXPRESS na Vercel

Este procedimento publica **somente uma implantação de Preview** para avaliação. Não mescla a PR e não altera a branch `main`.

## 1. Importar o repositório

1. Abra [vercel.com/new](https://vercel.com/new) e entre com a conta GitHub que tem acesso ao repositório.
2. Importe `flavimcacoal07-source/Rota-express`.
3. Em **Framework Preset**, selecione **Vite** (ou deixe a detecção automática).
4. Confirme:
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

## 2. Preservar produção e criar apenas Preview

Em **Settings → Git → Production Branch**, mantenha `main`.

A implantação para avaliação deve ser criada a partir desta branch:

```text
feat/gestor-financeiro-navegavel-2026-11-19
```

Ao importar ou configurar o projeto, não altere a branch de produção para a branch de desenvolvimento. O push nessa branch deve gerar uma implantação marcada como **Preview**, não Production.

## 3. Configurar somente variáveis públicas no ambiente Preview

Em **Settings → Environment Variables**, crie estas duas variáveis e marque apenas **Preview**:

| Nome | Valor |
|---|---|
| `VITE_SUPABASE_URL` | `https://vbxkuntxukparvemwuqp.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave `sb_publishable_` ativa do projeto (ou chave pública legada `anon`) |

Copie a chave diretamente de Supabase → **Project Settings → API Keys**. Não a coloque no Git, em mensagens, nem em variáveis de Production nesta etapa. **Nunca use `service_role`, secret key ou qualquer chave privada no navegador.**

Depois de salvar, faça **Redeploy** da implantação Preview para que ela receba as variáveis.

## 4. Liberar o redirecionamento do Supabase Auth

1. Abra o projeto Supabase `ROTA-EXPRESS`.
2. Vá a **Authentication → URL Configuration**.
3. Preserve o **Site URL** atual; não o troque para um domínio de Preview.
4. Em **Redirect URLs**, adicione o endereço HTTPS exato fornecido pela Vercel para esta implantação Preview. Se a aplicação utilizar um caminho de retorno, inclua também o caminho efetivamente usado pelo app.
5. Salve. Não adicione curingas amplos se o endereço exato da prévia estiver disponível.

Se a Vercel gerar um novo domínio de Preview, confira se ele também está permitido antes de testar recuperação de senha ou retorno de autenticação.

## 5. Testar antes de considerar liberado

Abra o endereço Preview no celular e verifique:

- A tela de login carrega sem erro de configuração.
- O gestor existente consegue entrar com seu e-mail e senha atuais.
- O perfil ativo `gestor` abre o painel administrativo.
- Um perfil que não seja gestor não recebe acesso ao financeiro geral.
- A navegação e os formulários dos módulos abrem em largura de celular.
- Recuperação de senha retorna ao domínio permitido.

Não cadastre usuários extras nem altere a função do gestor para fazer esse teste. Não use dados reais de operação até que os fluxos e permissões tenham sido validados.

## 6. O que enviar para concluir a validação

Compartilhe apenas o **URL público da implantação Preview** e, se houver, a mensagem de erro exibida. Não envie senha, token, cookie, chave de API ou arquivo `.env`.

## Situação e limites

- A branch de desenvolvimento é separada de `main`.
- A PR existente continua sujeita à revisão; este guia não autoriza merge.
- A prévia só estará disponível depois que a importação e as configurações acima forem concluídas na conta Vercel.
- Login, navegação e redirecionamentos só podem ser declarados validados depois de um teste real nesse domínio.
