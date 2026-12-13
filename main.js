document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('form-usuario');
    const inputUsuario = document.getElementById('usuario-github');
    const botaoBuscar = document.getElementById('btn-buscar');
    const statusMensagem = document.getElementById('status-mensagem');

    function atualizarStatus(texto, tipo) {
        statusMensagem.textContent = texto;
        statusMensagem.classList.remove('status-msg--ok', 'status-msg--erro');
        if (tipo) {
            statusMensagem.classList.add(`status-msg--${tipo}`);
        }
    }

    function preencherDadosNaTela(dados) {
        document.getElementById('nome-usuario').textContent = dados.name || dados.login;
        document.getElementById('login-usuario').textContent = `@${dados.login}`;
        document.getElementById('bio-usuario').textContent = dados.bio || 'Sem biografia cadastrada no perfil.';
        document.getElementById('localizacao-usuario').textContent = dados.location || 'Não informada';
        document.getElementById('repos-usuario').textContent = dados.public_repos ?? 0;
        document.getElementById('seguidores-usuario').textContent = dados.followers ?? 0;

        const linkPerfil = document.getElementById('link-perfil');
        if (linkPerfil && dados.html_url) {
            linkPerfil.href = dados.html_url;
        }
    }

    async function buscarPerfilAjax(nomeUsuario) {
        try {
            if (!nomeUsuario) {
                throw new Error('Por favor, digite um nome de usuário do GitHub.');
            }

            botaoBuscar.disabled = true;
            botaoBuscar.textContent = 'Buscando...';
            atualizarStatus('Carregando dados via AJAX (fetch)...', null);

            const endpoint = `https://api.github.com/users/${encodeURIComponent(nomeUsuario)}`;
            const resposta = await fetch(endpoint);

            if (!resposta.ok) {
                throw new Error(`Usuário não encontrado ou erro na requisição (HTTP ${resposta.status}).`);
            }

            const dados = await resposta.json();
            preencherDadosNaTela(dados);
            atualizarStatus(`Dados de @${dados.login} carregados com sucesso!`, 'ok');
        } catch (erro) {
            console.error('Erro capturado no catch:', erro);
            atualizarStatus(erro.message || 'Ocorreu um erro inesperado na requisição.', 'erro');
        } finally {
            botaoBuscar.disabled = false;
            botaoBuscar.textContent = 'Buscar via AJAX';
        }
    }

    form.addEventListener('submit', function (evento) {
        evento.preventDefault();
        const usuarioDigitado = inputUsuario.value.trim();
        buscarPerfilAjax(usuarioDigitado);
    });

    // Carrega os dados iniciais assim que a página abre
    buscarPerfilAjax(inputUsuario.value.trim());
});