"""Receitas dos 50 looks. Uma linha por preset; tudo em escala do Lightroom.

basic : ev, con, hi, sh, wh, bl
warm  : + quente / - frio;  tint: + magenta / - verde   (vão para as curvas RGB)
fade  : quanto o preto é levantado; cap: quanto o branco é rebaixado (0-100)
vib, sat
hsl   : cor -> (matiz, saturação, luminância)
grade : S/M/H (sombras, médios, altas) -> (matiz 0-360, saturação)
foto  : tex, cla, deh, vig, grain  (só existem no .xmp; LUT não guarda textura)
"""
R, O, Y, G, A, B, P, M = "Red Orange Yellow Green Aqua Blue Purple Magenta".split()
C = []


def _forca(hsl):
    """Intensifica as cores de cenário; laranja fica como escrito para proteger a pele."""
    k = lambda v, f, m: int(max(-m, min(m, round(v * f))))
    return {c: v if c == O else (k(v[0], 1.5, 60), k(v[1], 1.4, 60), k(v[2], 1.3, 40)) for c, v in hsl.items()}


def p(cat, name, desc, basic=(0, 0, 0, 0, 0, 0), warm=0, tint=0, fade=0, cap=0,
      vib=0, sat=0, hsl=None, grade=None, foto=(0, 0, 0, 0, 0), bw=None):
    C.append(dict(n=len(C) + 1, cat=cat, name=name, desc=desc, basic=basic, warm=round(warm * 1.35),
                  tint=round(tint * 1.3), fade=fade, cap=cap, vib=vib, sat=sat, hsl=_forca(hsl or {}),
                  grade=grade or {}, foto=foto, bw=bw))


K = "Praia e mar"
p(K, "Mar de Noronha", "Água turquesa intensa, areia limpa e céu profundo.", (.10, 12, -35, 20, 10, -8), 2, vib=18,
  hsl={A: (8, 28, -4), B: (-14, 16, -10), Y: (-8, -14, 8), G: (12, -8, 0)}, foto=(8, 8, 8, 0, 0))
p(K, "Areia Branca", "Claro e arejado, com areia quase branca e azul suave.", (.35, -6, -45, 35, 14, 6), -2, 1, fade=6, vib=8,
  hsl={O: (0, -10, 12), Y: (-6, -38, 18), A: (6, 8, 8), B: (-8, -4, 10)})
p(K, "Água de Coco", "Verde-água fresco e brancos macios.", (.22, 2, -30, 25, 8, 0), -4, -2, fade=5, vib=12,
  hsl={G: (22, -12, 6), A: (-14, 22, 8), B: (-24, 6, 6), Y: (4, -20, 8)}, grade={"S": (175, 9)})
p(K, "Maresia", "Névoa salgada: contraste baixo e azul lavado.", (.15, -20, -30, 30, -8, 14), -5, fade=20, cap=6, vib=-8, sat=-8,
  hsl={B: (-10, -14, 8), A: (4, -10, 6)}, grade={"S": (205, 12), "H": (45, 5)}, foto=(-6, -10, -6, 0, 10))
p(K, "Azul Atol", "Azuis saturados e escuros, ótimo para drone.", (0, 20, -30, 12, 8, -16), -4, vib=16,
  hsl={A: (14, 24, -14), B: (-6, 26, -18), O: (0, -6, 6), Y: (-10, -20, 6)}, foto=(12, 14, 12, -6, 0))
p(K, "Ressaca", "Mar bravo: dramático, frio e com textura.", (-.12, 28, -40, 10, 6, -22), -5, sat=-18,
  hsl={A: (8, -8, -12), B: (-6, -6, -16), O: (0, -8, 4)}, grade={"S": (210, 4)}, foto=(22, 24, 14, -14, 8))
p(K, "Piscina Natural", "Transparência da água em destaque, tons de esmeralda.", (.14, 10, -28, 26, 10, -4), 0, -4, vib=20,
  hsl={A: (-20, 26, 6), B: (-26, 10, 0), G: (16, 14, 4), Y: (6, -8, 6)}, foto=(6, 6, 10, 0, 0))
p(K, "Guarda-Sol", "Cores de barraca de praia: vermelho, amarelo e azul vivos.", (.15, 16, -25, 18, 12, -8), 5, vib=22,
  hsl={R: (4, 18, 0), O: (0, 4, 6), Y: (-6, 20, 6), A: (6, 14, 0), B: (-4, 16, -4)})
p(K, "Pele Dourada", "Bronzeado bonito sem alaranjar; o mar fica discreto.", (.18, 4, -28, 20, 6, -2), 7, 1, fade=4, vib=6,
  hsl={R: (10, -4, 4), O: (-3, 6, 7), Y: (-14, -10, 4), A: (0, -10, 0), B: (-4, -12, -2)}, grade={"H": (42, 7)}, foto=(-8, -4, 0, 0, 0))
p(K, "Beira-Mar 7h", "Primeira luz da manhã: limpo, frio nas sombras e creme nas altas.", (.24, -4, -35, 24, 8, 4), 2, 1, fade=8, vib=6,
  hsl={B: (-8, -6, 8), A: (2, 4, 6), Y: (-10, -16, 8)}, grade={"S": (215, 11), "H": (48, 11)})

K = "Pôr do sol"
p(K, "Hora Dourada", "Luz de fim de tarde quente e envolvente.", (.10, 6, -30, 18, 4, -4), 17, 3, fade=4, vib=10,
  hsl={Y: (-16, 6, 4), O: (-3, 6, 6), G: (-18, -16, 0), B: (0, -16, 0)}, grade={"S": (30, 8), "H": (42, 14)})
p(K, "Arpoador", "Laranja no céu e azul petróleo nas sombras.", (.02, 18, -35, 14, 6, -14), 9, 2, vib=14,
  hsl={O: (-5, 14, 2), Y: (-20, 10, 0), B: (-16, 8, -10), A: (6, 4, -8)}, grade={"S": (205, 22), "H": (36, 18)}, foto=(6, 10, 6, -10, 0))
p(K, "Céu de Manga", "Amarelo-manga e coral, saturado e alegre.", (.12, 10, -30, 20, 6, -4), 15, 6, vib=20,
  hsl={R: (14, 12, 4), O: (6, 12, 6), Y: (-14, 18, 4), P: (18, 10, 0), M: (10, 10, 0)}, grade={"H": (38, 16)})
p(K, "Rosa Trancoso", "Entardecer rosado e delicado.", (.18, -6, -28, 24, 2, 4), 5, 12, fade=9, vib=8,
  hsl={R: (-6, 4, 6), O: (-7, 2, 8), Y: (-24, -10, 6), B: (12, -6, 4), P: (12, 8, 4), M: (6, 8, 4)}, grade={"S": (320, 10), "H": (350, 11)})
p(K, "Silhueta", "Contraluz forte: pretos fechados e céu em chamas.", (-.18, 36, -30, -22, 6, -28), 13, 4, vib=16,
  hsl={R: (8, 16, 0), O: (0, 18, 0), Y: (-18, 12, -4)}, grade={"H": (34, 18)}, foto=(4, 12, 10, -16, 0))
p(K, "Hora Azul", "Depois que o sol cai: azul profundo com luzes quentes.", (-.05, 12, -25, 18, 4, -10), -9, 5, vib=10,
  hsl={B: (4, 14, -8), P: (-8, 6, -4), O: (0, 14, 8), Y: (-14, 10, 6)}, grade={"S": (228, 7), "H": (40, 11)}, foto=(0, 6, 4, -10, 0))
p(K, "Brasa", "Vermelho queimado e sombras marrons.", (-.05, 22, -32, 8, 2, -14), 15, 8, vib=4, sat=-4,
  hsl={R: (6, 12, -4), O: (-10, 12, -2), Y: (-30, 0, -4), G: (-30, -34, -8), B: (-6, -30, -8)}, grade={"S": (18, 16), "H": (30, 12)}, foto=(6, 10, 0, -14, 12))
p(K, "Último Raio", "Flare suave: sombras abertas e altas em pêssego.", (.22, -18, -35, 30, -4, 12), 13, 5, fade=17, cap=4, vib=2,
  hsl={O: (-2, -2, 8), Y: (-18, -8, 6), G: (-14, -22, 4), B: (0, -20, 4)}, grade={"S": (20, 14), "H": (38, 16)}, foto=(-10, -14, -10, 0, 0))
p(K, "Lilás Jericoacoara", "Céu lilás sobre dunas douradas.", (.10, 4, -30, 20, 4, 0), 3, 9, fade=7, vib=12,
  hsl={B: (24, 6, 2), P: (6, 14, 4), A: (24, -10, 0), Y: (-14, 4, 6), O: (-2, 6, 6)}, grade={"S": (265, 13), "H": (36, 11)})
p(K, "Duna Quente", "Areia de cobre e céu limpo, para dunas e deserto.", (.05, 18, -36, 14, 8, -10), 12, 2, vib=6,
  hsl={O: (-7, 12, 4), Y: (-24, 6, 4), B: (-12, 4, -12), A: (10, 0, -10)}, foto=(16, 14, 8, -6, 0))

K = "Mata e natureza"
p(K, "Mata Atlântica", "Verdes densos e úmidos, com sombras ricas.", (0, 14, -32, 18, 2, -12), 0, -3, vib=8,
  hsl={G: (10, 6, -14), Y: (18, -6, -10), A: (-14, -6, -6)}, grade={"S": (165, 12)}, foto=(10, 10, 6, -8, 0))
p(K, "Folha Nova", "Verde-limão vivo e luminoso.", (.22, 6, -26, 26, 8, 0), 3, -3, vib=16,
  hsl={G: (-14, 14, 9), Y: (8, 12, 7), B: (-6, 4, 0)}, foto=(6, 4, 0, 0, 0))
p(K, "Floresta Sombria", "Verde dessaturado, quase preto, com clima de filme. Melhor em paisagem, sem pessoas.", (-.22, 24, -40, 4, -8, -22), -5, -2, fade=7, sat=-20,
  hsl={G: (18, -26, -20), Y: (14, -34, -16), O: (-4, 2, 4), A: (0, -20, -10)}, grade={"S": (185, 15)}, foto=(12, 14, 0, -20, 10))
p(K, "Neblina da Serra", "Manhã de serra: macio, frio e silencioso.", (.18, -22, -20, 26, -8, 14), -7, -1, fade=18, cap=5, sat=-16,
  hsl={G: (14, -18, 6), Y: (8, -24, 6), B: (-6, -10, 4)}, grade={"S": (200, 12), "H": (210, 5)}, foto=(-6, -14, -14, 0, 0))
p(K, "Cachoeira", "Água branca com detalhe e pedras com textura.", (-.04, 26, -48, 22, 10, -18), -8, sat=-14, vib=4,
  hsl={G: (8, 2, -8), Y: (12, -10, -4), A: (6, -6, 0), B: (-8, -10, 0)}, grade={"S": (205, 3)}, foto=(20, 18, 10, -6, 0))
p(K, "Trilha", "Terroso e natural: musgo, tronco e pele equilibrados.", (.06, 10, -28, 18, 2, -8), 7, -1, fade=4, vib=2, sat=-6,
  hsl={G: (-14, -20, -6), Y: (-8, -12, -2), O: (-3, 4, 4), B: (-8, -16, -4)}, grade={"S": (45, 7)}, foto=(10, 8, 0, -6, 6))
p(K, "Cerrado", "Capim dourado, terra vermelha e céu aberto.", (.08, 16, -34, 14, 8, -10), 11, 3, vib=8,
  hsl={R: (6, 10, 0), O: (-5, 10, 2), Y: (-20, 8, 4), G: (-34, -14, 0), B: (-8, 6, -10)}, foto=(12, 10, 8, 0, 0))
p(K, "Pantanal", "Verde-oliva e água espelhada no calor úmido.", (.05, 12, -30, 20, 4, -8), 9, -4, vib=6,
  hsl={G: (-22, -8, -4), Y: (-4, 2, 2), B: (-16, -8, -4), A: (-10, -8, 0)}, grade={"S": (90, 8), "H": (48, 10)}, foto=(8, 8, 6, 0, 0))
p(K, "Lagoa Esmeralda", "Água verde-esmeralda entre montanhas.", (-.06, 18, -38, 16, 6, -10), -2, -7, vib=14,
  hsl={A: (-22, 20, -2), B: (-14, 10, -8), G: (14, 10, -4), Y: (4, -10, 0)}, foto=(10, 12, 10, 0, 0))
p(K, "Flor do Campo", "Pastel floral: rosa e amarelo leves sobre verde macio.", (.28, -10, -30, 28, 6, 8), 3, 4, fade=10, vib=12,
  hsl={G: (6, -26, 14), Y: (-4, -8, 12), R: (-4, 8, 6), M: (0, 14, 6), P: (4, 10, 6), B: (-4, -10, 10)}, foto=(-6, -8, 0, 0, 0))

K = "Verão vibrante"
p(K, "Tropicália", "Tudo no volume máximo, sem estourar.", (.12, 20, -30, 18, 12, -12), 4, 1, vib=30,
  hsl={G: (6, 16, -4), A: (0, 18, -2), B: (-6, 16, -8), Y: (-6, 14, 4), R: (2, 10, 0), O: (0, -4, 4)}, foto=(6, 8, 6, 0, 0))
p(K, "Dia de Piscina", "Azul-piscina, pele limpa e branco brilhante.", (.24, 12, -28, 22, 14, -6), -3, 1, vib=16,
  hsl={A: (4, 26, 8), B: (-22, 22, 4), O: (0, -2, 8), Y: (-8, -14, 8)})
p(K, "Picolé", "Doce e claro: rosa-chiclete, menta e amarelo-bebê.", (.32, -8, -30, 30, 8, 8), 0, 6, fade=9, vib=18,
  hsl={R: (-10, 8, 10), O: (-4, 0, 8), Y: (-4, 4, 12), G: (26, -4, 12), A: (-6, 14, 12), B: (-4, 6, 12), M: (0, 14, 8)}, grade={"S": (300, 8)})
p(K, "Caipirinha", "Verde-limão cítrico e contraste refrescante.", (.16, 14, -26, 20, 12, -6), -1, -5, vib=18,
  hsl={G: (-12, 22, 8), Y: (12, 20, 8), A: (-8, 8, 4), B: (-10, 4, 0), O: (0, -4, 4)}, grade={"H": (70, 6)})
p(K, "Sol a Pino", "Doma a luz dura do meio-dia: recupera céu e abre sombras.", (.0, -10, -62, 48, -10, 10), 3, vib=14,
  hsl={B: (-6, 8, -10), A: (2, 6, -4), O: (0, -2, 6)}, foto=(6, 6, 10, 0, 0))
p(K, "Arara", "Primárias fortes: vermelho, amarelo e azul de pena.", (-.08, 32, -30, 10, 8, -20), 3, 1, vib=24,
  hsl={R: (-2, 24, -2), Y: (-8, 22, 6), B: (6, 24, -10), G: (4, 4, -8), O: (0, 2, 4)}, foto=(8, 10, 0, 0, 0))
p(K, "Carnaval", "Magenta, roxo e dourado vibrando juntos.", (.10, 18, -26, 18, 8, -10), 4, 7, vib=22,
  hsl={M: (0, 24, 2), P: (10, 22, 2), R: (-6, 12, 0), Y: (-12, 16, 4), B: (12, 12, -4), O: (0, -2, 4)}, grade={"S": (285, 14), "H": (44, 9)})
p(K, "Festival", "Laranja e turquesa bem marcados, para clipes e reels.", (.05, 22, -30, 16, 8, -14), 5, vib=12,
  hsl={O: (-2, 10, 4), Y: (-22, 6, 0), G: (26, -20, -6), B: (-20, 10, -8), A: (0, 12, -4)}, grade={"S": (190, 26), "H": (34, 15)}, foto=(6, 10, 4, -8, 0))
p(K, "Luz de Janela", "Claro e neutro, para casa de praia, comida e look do dia.", (.34, 0, -34, 30, 14, 2), 1, 1, fade=3, vib=8,
  hsl={O: (0, -4, 8), Y: (-6, -18, 10), G: (6, -12, 6), B: (-6, -10, 6)})
p(K, "Noite de Luau", "Fogueira quente contra noite azul.", (.08, 16, -30, 26, 6, -12), 5, 3, vib=12,
  hsl={O: (-4, 14, 6), R: (6, 10, 2), Y: (-20, 10, 4), B: (6, 10, -10)}, grade={"S": (232, 19), "H": (32, 16)}, foto=(0, 6, 0, -14, 6))

K = "Filme e vintage"
p(K, "Verão 76", "Foto de álbum: amarelo, desbotado e nostálgico.", (.10, -4, -25, 12, -6, 8), 16, 2, fade=22, cap=10, sat=-10,
  hsl={B: (-24, -24, 4), G: (-20, -18, 2), Y: (-10, 4, 0), R: (8, 4, 0)}, grade={"S": (25, 14), "H": (50, 14)}, foto=(-6, -6, 0, -14, 30))
p(K, "Super 8", "Filme caseiro: preto levantado, vermelho e ciano típicos.", (.02, 16, -20, 4, -6, 2), 9, 5, fade=17, cap=9, vib=4,
  hsl={R: (4, 14, -4), B: (-26, -6, -4), A: (-6, 4, -4), G: (-10, -16, -6)}, grade={"S": (195, 16), "H": (44, 16)}, foto=(-10, -4, 0, -24, 42))
p(K, "Negativo 400", "Inspirado em filme negativo: pele suave e verdes frios.", (.24, -4, -32, 18, -2, 4), 3, 2, fade=9, cap=2, vib=2,
  hsl={O: (-3, -4, 6), Y: (-8, -14, 6), G: (24, -20, 0), B: (-14, -10, 4), A: (0, -8, 4)}, grade={"S": (170, 9), "H": (40, 8)}, foto=(-4, -4, 0, 0, 16))
p(K, "Cromo Azul", "Inspirado em slide: denso, contrastado e de azul profundo.", (-.08, 30, -24, -4, 4, -18), 2, 2, vib=10,
  hsl={B: (0, 20, -20), A: (12, 8, -12), R: (0, 16, -4), Y: (-10, 8, 0), G: (6, 0, -12)}, foto=(6, 10, 0, -8, 12))
p(K, "Polaroid Molhada", "Instantânea: ciano nas sombras e branco cremoso.", (.20, -10, -22, 20, -8, 12), 3, -4, fade=20, cap=8, sat=-12,
  hsl={B: (-20, -12, 6), O: (0, -4, 6), G: (14, -20, 4)}, grade={"S": (185, 20), "H": (50, 14)}, foto=(-10, -10, 0, -10, 20))
p(K, "Cinema Litoral", "Visual de longa-metragem: azul-petróleo discreto e pele quente.", (-.05, 16, -36, 10, -4, -8), 3, fade=7, cap=3, sat=-12,
  hsl={B: (-20, -10, -8), A: (4, -10, -6), G: (20, -28, -8), Y: (-16, -20, -2), O: (-2, 8, 4)}, grade={"S": (198, 14), "H": (38, 11)}, foto=(0, 8, 0, -10, 12))
p(K, "Matte Praiano", "Fosco e neutro, um feed coerente sem esforço.", (.12, -6, -30, 20, -8, 8), 4, 1, fade=19, cap=7, sat=-14,
  hsl={B: (-10, -14, 2), G: (-8, -24, 0), Y: (-12, -18, 4), O: (-2, 0, 5)}, foto=(0, -4, 0, 0, 10))
p(K, "Sal e Prata", "Preto e branco clássico, com céu escuro.", (.02, 24, -34, 16, 10, -16),
  bw={R: 10, O: 18, Y: 14, G: 0, A: -22, B: -38, P: -10, M: 0}, foto=(14, 16, 8, -10, 14))
p(K, "Areia em P&B", "Preto e branco claro e macio, com pele luminosa.", (.28, -8, -30, 28, 6, 8), fade=10,
  bw={R: 20, O: 28, Y: 22, G: 8, A: 4, B: -4, P: 0, M: 8}, foto=(-4, -4, 0, 0, 8))
p(K, "Sépia Atlântica", "Monocromático quente, tom de cartão-postal antigo.", (.08, 8, -28, 14, -4, 2), fade=14, cap=6,
  bw={R: 6, O: 14, Y: 12, G: 0, A: -12, B: -20, P: -4, M: 0}, grade={"S": (28, 20), "M": (34, 14), "H": (44, 16)}, foto=(4, 4, 0, -14, 22))
LOOKS = C
