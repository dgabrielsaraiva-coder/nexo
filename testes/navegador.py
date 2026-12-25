"""Percorre o NEXO no navegador como uma pessoa faria. Uso: python testes/navegador.py [cel-claro cel-escuro pc-claro pc-escuro limites campus m02 m03 ...]
Precisa do Playwright (pip install playwright) e do Edge. As capturas ficam em testes/capturas."""
import pathlib, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
RAIZ = pathlib.Path(__file__).resolve().parent.parent
URL, FOTOS = (RAIZ / 'index.html').as_uri(), RAIZ / 'testes' / 'capturas'
TODOS = ['cel-claro', 'cel-escuro', 'pc-claro', 'pc-escuro', 'limites', 'campus'] + sorted(f.stem for f in (RAIZ / 'js' / 'modulos').glob('m[0-9][0-9].js') if f.stem != 'm01')
ROTAS = ['', 'multiplayer', 'ajustes', 'm01', 'm01/entender', 'm01/calma', 'm01/desafio', 'm01/empresa', 'm01/calculo', 'm01/treino', 'duelo']
CERTA = "() => { const e = NEXO.app.atual; return { f: e.formato, r: e.resposta && NEXO.num.mostrar(e.resposta), i: e.formato === 'escolha' ? e.opcoes.findIndex(o => o.certa) : e.linhaErrada, n: e.formato === 'escolha' ? e.opcoes.length : (e.linhas || []).length, erro: e.erros && e.erros[0] && NEXO.num.mostrar(e.erros[0].valor), t: e.tipo }; }"
# Desenha o campus com os módulos dados como dominados, sem mexer no progresso.
CAMPUS = "(ns) => { const e = {}; for (let i = 1; i <= 12; i++) e[i] = ns.includes(i) ? 'dominado' : 'novo'; document.querySelector('.campus').replaceWith(NEXO.ui.campus(e, 1, (n) => { window.clicado = n; })); }"
VISIVEIS = "(s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).length"
SOBRA = "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"
# Contraste dos textos visíveis contra o fundo sólido mais próximo (4,5:1; 3:1 para texto grande).
CONTRASTE = """() => { const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
 const cor = s => (s.match(/[\\d.]+/g) || []).map(Number), ruins = [];
 for (const e of document.querySelectorAll('#app *')) { if (e.closest('svg') || e.closest(':disabled') || !e.offsetParent || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
  const st = getComputedStyle(e); let b = e, f = null; while (b && !f) { const c = cor(getComputedStyle(b).backgroundColor); if (c.length === 3 || c[3] > 0) f = c; b = b.parentElement; } f = f || [255, 255, 255];
  const a = lum(cor(st.color).slice(0, 3)), z = lum(f.slice(0, 3)), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), g = parseFloat(st.fontSize) >= 24;
  if (r < (g ? 3 : 4.5)) ruins.push(e.textContent.trim().slice(0, 30) + ' ' + r.toFixed(2)); } return ruins; }"""


def rodar(caso):
    from playwright.sync_api import sync_playwright
    falhas, feitos = [], 0
    def ok(cond, nome):
        nonlocal feitos
        feitos += 1
        if not cond: falhas.append(nome); print(f'FALHA {caso}: {nome}')
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        def pagina(cel, escuro, larg=None, **kw):
            c = b.new_context(viewport={'width': larg or (390 if cel else 1280), 'height': 844 if cel else 860}, has_touch=cel, is_mobile=cel, color_scheme='dark' if escuro else 'light', **kw)
            c.set_default_timeout(6000); g = c.new_page()
            g.on('pageerror', lambda e: ok(False, f'erro de script: {e}')); g.on('request', lambda r: ok(r.url.startswith(('file:', 'data:')), 'pedido externo: ' + r.url))
            return g
        def ir(g, r):
            g.goto('about:blank'); g.goto(URL + '#/' + r); g.wait_for_selector('h1')
        def responder(g, valor, cel):
            valor = valor.replace('.', '')  # o teclado do jogo não tem o ponto de milhar
            if cel:
                for t in valor: g.click(f'.teclado .tecla:text-is("{t}")')
            else: g.fill('#resposta', valor)
        mostrados = {}  # tipos cujo exemplo já apareceu resolvido, por página
        def exemplos(g):
            g.wait_for_selector('.exercicio, .exemplo.visto, .placar-final')
            while g.locator('.exemplo.visto').count():
                x = g.locator('.exemplo.visto'); tipos = x.get_attribute('data-tipos').split(); ok(x.is_visible() and x.locator('.passos li').first.is_visible() and x.locator('.cuidado').is_visible(), f'exemplo de {tipos} resolvido e visível')
                ok(g.locator('#resposta, .opcao').count() == 0, f'exercício junto do primeiro exemplo de {tipos}'); ok(g.evaluate(SOBRA) <= 0, f'sobra no exemplo de {tipos}'); c = g.evaluate(CONTRASTE); ok(not c, f'contraste no exemplo de {tipos}: {c}')
                if not mostrados.get(g): g.screenshot(path=str(FOTOS / f'{caso}-exemplo.png'), full_page=True)
                novo = not set(tipos) <= mostrados.setdefault(g, set()); ok(novo, f'exemplo de {tipos} repetido'); mostrados[g].update(tipos); g.click('text=Agora é a minha vez'); g.wait_for_selector('.exercicio')
        def ver_ordem(g): e = g.evaluate(CERTA); ok(e['t'] in mostrados.get(g, ()), f'{e["t"]}: primeira tentativa antes do exemplo'); return e
        def resolver(g, cel, errar=False, forcado=False):  # forcado: o teste trocou o tipo sorteado, então o exemplo mostrado é de outro
            exemplos(g); e = g.evaluate(CERTA) if forcado else ver_ordem(g)
            if e['f'] == 'numero':
                if errar and e['erro']:
                    responder(g, e['erro'], cel); g.click('.resposta .btn'); ok(g.locator('.retorno.errado p').first.inner_text() != '', 'erro sem explicação')
                    g.fill('#resposta', '')
                responder(g, e['r'], cel); g.click('.resposta .btn')
            else:
                if errar:
                    outro = next(i for i in range(1 if e['f'] == 'linha' else 0, e['n']) if i != e['i'])
                    g.click(f'.opcao[data-i="{outro}"]'); g.wait_for_selector('.retorno.errado')
                g.click(f'.opcao[data-i="{e["i"]}"]')
            return e['t']
        def etapa(g, cel, errar_em=(), foto=None):
            vistos = []
            for k in range(25):
                exemplos(g)
                if g.locator('.placar-final').count(): break
                if k in errar_em: g.click('text=Dica 1 de 3'); ok('Dica 1' in g.inner_text('.dicas'), 'dica não apareceu')
                vistos.append(resolver(g, cel, k in errar_em)); g.wait_for_selector('.retorno.certo')
                if foto and k == foto[0]: g.screenshot(path=str(FOTOS / f'{caso}-{foto[1]}.png'))
                ok(g.evaluate(SOBRA) <= 0, f'sobra lateral em {vistos[-1]}'); g.click('.btn:text-is("Continuar")')
            ok(g.locator('.placar-final').count() == 1, 'etapa não terminou'); return vistos

        if caso == 'campus':
            # Campus vazio, no meio e completo, de dia e de noite; gente por módulo, clique e movimento reduzido
            gente = {}
            for cel in (True, False):
                for escuro in (False, True):
                    g = pagina(cel, escuro, reduced_motion='no-preference'); ir(g, ''); nome = f"campus-{'cel' if cel else 'pc'}-{'noite' if escuro else 'dia'}"
                    for ns in ([], [1, 2, 3, 4, 5], list(range(1, 13))):
                        g.evaluate(CAMPUS, ns); q = len(ns); ok(g.locator('.predio').count() == 12 and g.locator('.pino').count() == 12, f'{nome}: 12 lugares'); ok(g.locator('.predio.dominado').count() == q, f'{nome}: {q} dominados')
                        ok((g.evaluate(VISIVEIS, '.poste') > 0) == (escuro and q > 0), f'{nome}: postes com {q}'); ok((g.evaluate(VISIVEIS, '.gente') > 0) == (q > 0), f'{nome}: gente com {q}')
                        ok(not g.evaluate("[...document.querySelectorAll('.campus *')].some((e) => /NaN|undefined/.test(e.outerHTML.split('>')[0]))"), f'{nome}: desenho com número inválido')
                        ok(not g.evaluate("[...document.querySelectorAll('.campus [style*=\"var(\"]')].filter((e) => { const v = e.getAttribute('style').match(/var\\((--[\\w-]+)/)[1]; return !getComputedStyle(e).getPropertyValue(v).trim(); }).map((e) => e.getAttribute('style'))"), f'{nome}: cor sem definição')
                        fora = g.evaluate("() => { const c = [...document.querySelectorAll('.pino circle')].map((e) => e.getBoundingClientRect()); return c.some((a, i) => c.some((b, j) => i < j && Math.hypot(a.x - b.x, a.y - b.y) < a.width)); }"); ok(not fora, f'{nome}: números encostados')
                        ok(g.evaluate(SOBRA) <= 0, f'{nome}: sobra lateral'); g.screenshot(path=str(FOTOS / f'{nome}-{q}.png'))
                    gente[cel] = g.evaluate(VISIVEIS, '.gente'); ok(g.evaluate("getComputedStyle(document.querySelector('.move')).animationName") != 'none', f'{nome}: sem movimento')
                    for n in range(1, 13): g.evaluate("(n) => { window.clicado = 0; document.querySelector(`.predio[data-n=\"${n}\"] path`).dispatchEvent(new MouseEvent('click', { bubbles: true })); }", n); ok(g.evaluate('clicado') == n, f'{nome}: clique no lugar {n}')
                    g.emulate_media(reduced_motion='reduce'); ok(g.evaluate("[...document.querySelectorAll('.campus *')].every((e) => getComputedStyle(e).animationName === 'none')"), f'{nome}: movimento apesar da preferência')
                    g.context.close()
            # O mapa é só visual: a lista ao lado leva aos mesmos lugares, com estado e módulo sugerido, por teclado e em tela pequena
            for larg in (320, 360, 1280):
                g = pagina(larg < 700, False, larg); ir(g, ''); ok(g.get_attribute('.campus', 'aria-hidden') == 'true' and g.locator('.campus a, .campus button, .campus [tabindex]').count() == 0, f'mapa fora da leitura e do teclado em {larg}px')
                abertos = sorted(g.evaluate("[...document.querySelectorAll('.predio.aberto')].map((e) => +e.dataset.n)")); links = g.evaluate("[...document.querySelectorAll('.lista-modulos ul a')].map((e) => ({ n: +e.hash.slice(3), nome: e.getAttribute('aria-label'), alto: e.getBoundingClientRect().height }))")
                ok(abertos and abertos == [x['n'] for x in links], f'a lista leva a todos os lugares abertos: {abertos} {links}'); ok(all(any(q in x['nome'] for q in ('não iniciado', 'em estudo', 'dominado')) for x in links), 'estado no nome do link')
                ok(sum('módulo sugerido agora' in x['nome'] for x in links) == 1, 'um módulo sugerido'); ok(all(x['alto'] >= 44 for x in links), f'links pequenos em {larg}px'); ok(g.locator('.lista-modulos .fechado').count() == 12 - len(links), 'módulos fechados aparecem na lista'); ok(g.evaluate(SOBRA) <= 0, f'lista com sobra em {larg}px')
                vistos = set()
                for _ in range(30): g.keyboard.press('Tab'); vistos.add(g.evaluate("document.activeElement.getAttribute('href')"))
                ok(all(f"#/m{x['n']:02d}" in vistos for x in links), f'teclado não chega a todos os módulos em {larg}px'); g.context.close()
            ok(0 < gente[True] < gente[False], f'celular deveria mostrar menos gente: {gente}')
            # O tema escolhido nos ajustes vale mais que o do aparelho
            g = pagina(False, True); ir(g, 'ajustes'); g.check('input[value=claro]'); g.evaluate("location.hash = '#/'"); g.wait_for_selector('.campus'); g.evaluate(CAMPUS, [1]); ok(g.evaluate(VISIVEIS, '.poste') == 0, 'tema claro com campus de noite')
        elif caso[0] == 'm':
            # Um módulo inteiro: telas, objetos, todas as partes, todos os tipos em 360px e o duelo com as contas dele
            for cel, escuro in ((True, True), (False, False)):
                g = pagina(cel, escuro); g.clock.install(); nome = 'cel' if cel else 'pc'
                for r in ['', '/entender', '/calma', '/desafio', '/empresa', '/calculo', '/treino']:
                    ir(g, caso + r); s = g.evaluate(SOBRA); ok(s <= 0, f'{nome}: sobra de {s}px em {r}'); c = g.evaluate(CONTRASTE); ok(not c, f'{nome}: contraste em {r}: {c}'); ok(g.locator('h1').count() == 1, f'{nome}: um h1 em {r}')
                ir(g, caso + '/entender'); n = g.locator('input[type=range]').count(); ok(n + g.locator('.opcao-curta').count() > 0, 'sem objeto para mexer')
                g.screenshot(path=str(FOTOS / f'{caso}-{nome}-entender.png'), full_page=True)
                for i in range(n):
                    for tecla in ('Home', 'End'):
                        antes = g.inner_text('main'); g.locator('input[type=range]').nth(i).press(tecla); s = g.evaluate(SOBRA); ok(s <= 0, f'{nome}: controle {i} em {tecla} com sobra de {s}px')
                    ok(g.inner_text('main') != antes, f'{nome}: controle {i} não muda nada'); ok(not g.evaluate("/NaN|undefined|Infinity/.test(document.querySelector('main').innerHTML)"), f'{nome}: controle {i} com valor inválido')
                for i in range(g.locator('.opcao-curta').count()): g.locator('.opcao-curta').nth(i).click(); s = g.evaluate(SOBRA); ok(s <= 0, f'{nome}: opção {i} com sobra de {s}px')
                ok(not g.evaluate(CONTRASTE), f'{nome}: contraste nos objetos {g.evaluate(CONTRASTE)}')
                for r, minimo in [('calma', len(g.evaluate(f"NEXO.motor.modulos.get('{caso}').tipos.map((t) => t.id)"))), ('desafio', 3), ('empresa', 3), ('calculo', 1)]: ir(g, f'{caso}/{r}'); v = etapa(g, cel, (1,), (2, f'{nome}-{r}')); ok(len(v) >= minimo, f'{nome}: {r} com {len(v)} exercícios')
                ir(g, caso + '/treino'); g.click('text=Começar'); exemplos(g); g.wait_for_selector('#resposta'); e = ver_ordem(g); responder(g, e['r'], cel); g.click('.resposta .btn'); ok(g.locator('.retorno.errado').count() == 0, f'{nome}: treino recusou a resposta certa')
                ir(g, 'duelo/' + caso); g.click('[data-nivel="calouro"]'); g.clock.run_for(2300); g.wait_for_selector('#resposta'); do_modulo = g.evaluate(f"NEXO.motor.modulos.get('{caso}').tipos.filter((t) => t.rapido).map((t) => t.id)")
                for k in range(6):
                    g.clock.run_for(3000); e = g.evaluate(CERTA); ok(e['t'] in do_modulo, f'{nome}: duelo com conta de fora: {e["t"]}'); responder(g, e['r'], cel); g.click('.resposta .btn')
                ok(g.evaluate(SOBRA) <= 0, f'{nome}: sobra no duelo'); g.context.close()
            g = pagina(True, False, 360); ir(g, caso); g.evaluate("() => { NEXO.motor.gerarOriginal = NEXO.motor.gerar; }")
            for tipo in g.evaluate(f"NEXO.motor.modulos.get('{caso}').tipos.map((t) => t.id)"):
                for nivel in (1, 2, 3):
                    g.evaluate(f"() => {{ NEXO.motor.gerar = (m, t, n, s) => NEXO.motor.gerarOriginal(m, '{tipo}', {nivel}, s); location.hash = '#/{caso}'; }}"); g.wait_for_selector('.partes'); g.evaluate(f"() => {{ location.hash = '#/{caso}/desafio'; }}"); g.wait_for_selector('.exercicio, .exemplo.visto'); exemplos(g)
                    s = g.evaluate(SOBRA); ok(s <= 0, f'{tipo} nível {nivel}: sobra de {s}px'); resolver(g, True, nivel == 2, True); g.wait_for_selector('.retorno.certo'); s = g.evaluate(SOBRA); ok(s <= 0, f'{tipo} nível {nivel}: sobra de {s}px na explicação')
                    cortado = g.evaluate("[...document.querySelectorAll('main *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && e.clientWidth).map((e) => e.className + ':' + e.textContent.slice(0, 40))"); ok(not cortado, f'{tipo} nível {nivel}: conta cortada {cortado}')
        elif caso != 'limites':
            cel, escuro = caso.startswith('cel'), caso.endswith('escuro'); g = pagina(cel, escuro)
            g.clock.install(); ir(g, '')
            ok(g.title() == 'NEXO Matemática Universitária', 'título'); g.screenshot(path=str(FOTOS / f'{caso}-inicio.png'))
            for r in ROTAS:
                ir(g, r); s = g.evaluate(SOBRA); ok(s <= 0, f'sobra lateral de {s}px em /{r}'); c = g.evaluate(CONTRASTE); ok(not c, f'contraste em /{r}: {c}')
                ok(g.locator('h1').count() == 1, f'um h1 em /{r}')
            # Entender: ficha, arraste e teclado
            ir(g, 'm01/entender'); g.focus('input[aria-label="Dívidas"]'); [g.keyboard.press('ArrowRight') for _ in range(5)]; ok('sobram 2 unidades do lado negativo' in g.inner_text('.leitura >> nth=0'), 'pares pelo teclado'); g.click('.ficha.divida >> nth=0'); ok('O saldo subiu' in g.inner_text('.leitura >> nth=1'), 'tirar dívida não subiu o saldo')
            g.focus('.alca >> nth=0'); [g.keyboard.press('ArrowLeft') for _ in range(4)]; ok(g.get_attribute('.alca >> nth=0', 'aria-valuenow') == '-2', 'fator pelo teclado')
            g.locator('.arrasta >> nth=0').scroll_into_view_if_needed(); q = g.locator('.arrasta >> nth=0').bounding_box(); y = q['y'] + q['height'] * .66
            g.mouse.move(q['x'] + q['width'] * .5, y); g.mouse.down(); g.mouse.move(q['x'] + q['width'] * .84, y, steps=4); g.mouse.up(); ok(g.get_attribute('.alca >> nth=0', 'aria-valuenow') == '3', 'fator pelo arraste')
            g.screenshot(path=str(FOTOS / f'{caso}-entender.png')); g.click('.opcao-curta >> nth=1'); g.click('text=Praticar com calma')
            # Treino antes de "Com calma": sem relógio
            ir(g, 'm01/treino'); ok('sem relógio' in g.inner_text('main'), 'treino deveria começar sem relógio'); g.click('text=Começar')
            for k in range(15):
                exemplos(g); e = ver_ordem(g); responder(g, e['erro'] if k == 2 and e['erro'] else e['r'], cel); g.click('.resposta .btn')
                if g.locator('.retorno.errado').count(): g.click('.btn:text-is("Continuar")')
            ok(g.locator('.placar-final').count() == 1, 'fim do treino sem relógio')
            # As partes com exercícios
            ir(g, 'm01/calma'); exemplos(g); ok(g.locator('text=Rever o exemplo resolvido').count() == 1, 'exemplo disponível no exercício'); g.screenshot(path=str(FOTOS / f'{caso}-exercicio.png')); v = etapa(g, cel, (0, 6), (6, 'retorno')); ok(len(set(v)) == 9, f'com calma deveria ter 9 tipos, teve {len(set(v))}')
            ok('Vale revisar' in g.inner_text('main'), 'fim da etapa não mostra o que travou'); g.screenshot(path=str(FOTOS / f'{caso}-fim-etapa.png'))
            for r, n in [('desafio', 6), ('empresa', 5), ('calculo', 3)]: ir(g, 'm01/' + r); v = etapa(g, cel, (1,)); ok(len(v) == n, f'{r}: {len(v)} exercícios')
            # Treino com relógio, que para durante a explicação
            ir(g, 'm01/treino'); ok('3 minutos' in g.inner_text('main'), 'treino deveria ter relógio'); g.click('text=Começar')
            for k in range(6):
                g.clock.run_for(4000 + 1000 * k); e = g.evaluate(CERTA); responder(g, e['r'], cel); g.click('.resposta .btn')
            responder(g, '99999', cel); g.click('.resposta .btn'); g.wait_for_selector('.retorno.errado'); antes = g.inner_text('.contador'); g.clock.run_for(20000); ok(g.inner_text('.contador') == antes, 'relógio andou durante a explicação')
            g.click('.btn:text-is("Continuar")'); g.clock.run_for(181000); ok('Fim do treino' in g.inner_text('h1'), 'treino não terminou no tempo'); ok(g.locator('text=Onde você mais demorou').count() == 1, 'sem contas mais demoradas')
            g.screenshot(path=str(FOTOS / f'{caso}-fim-treino.png'), full_page=True)
            # Duelos: uma vitória e uma derrota, com o placar conferido
            for nivel, n, espera, fim in [('calouro', 14, 5000, 'Você venceu'), ('professor', 2, 9000, 'Noves venceu'), ('meu-ritmo', 1, 3000, 'Noves venceu')]:
                ir(g, 'duelo'); g.click(f'[data-nivel="{nivel}"]'); g.clock.run_for(2300); g.wait_for_selector('#resposta')
                ok((g.locator('text=foi ajustado às suas contas').count() == 1) == (nivel == 'meu-ritmo'), f'aviso de ajuste em {nivel}')
                for k in range(n):
                    g.clock.run_for(espera); e = g.evaluate(CERTA); responder(g, e['r'], cel); g.click('.resposta .btn')
                g.click('text=Pular')
                if nivel == 'calouro': g.screenshot(path=str(FOTOS / f'{caso}-duelo.png')); ok(g.evaluate(SOBRA) <= 0, 'sobra lateral no duelo')
                g.clock.run_for(91000); ok(g.inner_text('h1') == fim, f'{nivel}: {g.inner_text("h1")}')
                d = g.evaluate('NEXO.progresso.abrir().duelos.at(-1)'); ok(d['eu'] == n and f'{n} × {d["ela"]}' in g.inner_text('.placar-final'), f'placar em {nivel}: {d}')
                if nivel == 'calouro': g.screenshot(path=str(FOTOS / f'{caso}-fim-duelo.png'), full_page=True); ok(not g.evaluate(CONTRASTE), f'contraste no fim do duelo {g.evaluate(CONTRASTE)}')
            # Progresso continua depois de recarregar; dominado exige outro dia
            ir(g, ''); ok(g.locator('.predio.estudo').count() == 1, 'campus sem módulo em estudo')
            um_dia = "(l) => l.forEach((t) => NEXO.progresso.registrar('m01', t, { limpo: true }, '2001-01-01'))"; g.evaluate(um_dia, ['ordem']); ir(g, ''); ok(g.locator('.predio.dominado').count() == 0, 'um tipo no segundo dia não deveria bastar'); g.evaluate(um_dia, ['ordem', 'mental', 'lucro']); ir(g, ''); ok(g.locator('.predio.dominado').count() == 1 and '1 de 11' in g.inner_text('.indicador'), 'domínio em dois dias'); g.screenshot(path=str(FOTOS / f'{caso}-dominado.png'))
        else:
            # Larguras pequenas, armazenamento bloqueado ou estragado, teclado, dados e tema
            for larg in (360, 768, 981):
                g = pagina(larg < 700, False, larg)
                for r in ROTAS: ir(g, r); s = g.evaluate(SOBRA); ok(s <= 0, f'sobra de {s}px em /{r} com {larg}px')
                if larg == 360:
                    g.set_viewport_size({'width': 360, 'height': 640}); ir(g, 'duelo'); g.click('[data-nivel="professor"]'); g.wait_for_selector('#resposta'); q = g.locator('.tecla >> nth=-1').bounding_box(); ok(q['y'] + q['height'] <= 640, f'teclado do duelo não cabe em 360x640: {q}'); q = g.locator('text=Pular').bounding_box(); ok(q['y'] + q['height'] <= 640, f'Pular fora da tela: {q}'); g.screenshot(path=str(FOTOS / 'limites-duelo-360x640.png'))
                    # Todas as fórmulas longas do módulo cabem
                    for tipo in ('parenteses-passo', 'achar-erro', 'por-que', 'lucro'):
                        for nivel in (1, 2, 3):
                            g.evaluate(f"NEXO.motor.gerarOriginal ??= NEXO.motor.gerar; NEXO.motor.gerar = (m, t, n, s) => NEXO.motor.gerarOriginal(m, '{tipo}', {nivel}, s); location.hash = '#/m01'"); g.wait_for_selector('.partes'); g.evaluate("location.hash = '#/m01/calma'"); g.wait_for_selector('.exercicio, .exemplo.visto'); exemplos(g); s = g.evaluate(SOBRA); ok(s <= 0, f'{tipo} nível {nivel}: sobra de {s}px')
                            if nivel == 3: g.screenshot(path=str(FOTOS / f'limites-{tipo}.png'))
            g = pagina(False, False); g.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } })"); ir(g, 'm01/calma'); etapa(g, False); ir(g, 'ajustes')
            g.evaluate("NEXO.progresso.tema('claro')"); g.evaluate("location.hash = '#/'"); g.wait_for_selector('.campus'); g.evaluate("location.hash = '#/ajustes'"); g.wait_for_selector('fieldset'); ok('não permite guardar' in g.inner_text('main'), 'aviso de armazenamento bloqueado')
            for lixo in ('{', '[]', '"x"', '{"versao":1,"modulos":null}', '{"versao":1,"modulos":{},"ritmo":"a","duelos":null}', '{"versao":1,"modulos":{},"ritmo":[null,3,{}],"duelos":[]}'):
                g = pagina(False, False); g.add_init_script(f"if (location.protocol === 'file:') localStorage.setItem('nexo-progresso-v1', {lixo!r})"); ir(g, 'duelo'); ok(g.locator('.niveis li').count() == 5, f'dado estragado: {lixo}')
            # Só teclado: do início até resolver um exercício
            g = pagina(False, False); ir(g, '')
            for _ in range(30):
                g.keyboard.press('Tab')
                if (g.evaluate("document.activeElement.getAttribute('href')") or '') == '#/m01': break
            g.keyboard.press('Enter'); g.wait_for_selector('.partes')
            for _ in range(30):
                g.keyboard.press('Tab')
                if (g.evaluate("document.activeElement.getAttribute('href')") or '') == '#/m01/calma': break
            g.keyboard.press('Enter'); g.wait_for_selector('.exemplo.visto')
            for _ in range(12):
                g.keyboard.press('Tab')
                if g.evaluate("document.activeElement.textContent") == 'Agora é a minha vez': break
            g.keyboard.press('Enter'); g.wait_for_selector('#resposta'); e = g.evaluate(CERTA); g.keyboard.type('abc'); g.keyboard.press('Enter'); ok('Digite um número' in g.inner_text('#aviso'), 'texto inválido'); g.keyboard.press('Control+A'); g.keyboard.type(e['r'].replace('−', '-')); g.keyboard.press('Enter'); g.wait_for_selector('.retorno.certo'); g.keyboard.press('Enter')
            ok(g.inner_text('.contador') == '2 de 9', 'teclado não avançou')
            ok(g.evaluate("NEXO.progresso.abrir().modulos.m01.tipos['soma-sinais'].limpos") == 1, 'texto inválido contou como erro')
            # Tema e apagar progresso
            ir(g, 'ajustes'); g.check('input[value=escuro]'); fundo = g.evaluate("getComputedStyle(document.body).backgroundColor"); ok(fundo == 'rgb(13, 20, 36)', 'tema escuro'); g.click('text=Apagar meu progresso'); g.click('text=Apagar mesmo assim'); ok(g.evaluate("NEXO.progresso.estado('m01')") == 'novo', 'apagar'); g.reload(); ok(g.evaluate("getComputedStyle(document.body).backgroundColor") == fundo, 'tema guardado')
            # Desistir no meio não deixa o relógio correndo
            ir(g, 'duelo'); g.click('[data-nivel="calouro"]'); g.wait_for_selector('#resposta'); g.click('text=Desistir'); g.wait_for_timeout(500); ok(g.locator('.niveis').count() == 1, 'desistir')
        b.close()
    print(f'{"ok   " if not falhas else "FALHOU"} {caso}: {feitos} verificações, {len(falhas)} falhas'); return not falhas


if __name__ == '__main__':
    FOTOS.mkdir(exist_ok=True); casos = sys.argv[1:] or TODOS
    if len(casos) == 1: sys.exit(0 if rodar(casos[0]) else 1)
    # Cada caso em um processo próprio, no máximo três ao mesmo tempo
    fila, vivos, erro = list(casos), [], 0
    while fila or vivos:
        while fila and len(vivos) < 3: vivos.append(subprocess.Popen([sys.executable, __file__, fila.pop(0)]))
        erro |= vivos.pop(0).wait()
    print('RESULTADO: tudo passou' if not erro else 'RESULTADO: há falhas'); sys.exit(erro)
