"""50 efeitos para o Lightroom (só foto). Mesma notação de looks.py.

foto  : textura, claridade, desembaçar, vinheta, grão
grao  : tamanho do grão;  vin: (ponto médio, difusão, arredondamento)
curves: (x, R, G, B) para efeitos que precisam de curva própria
"""
from looks import R, O, Y, G, A, B, P, M
E = []


def e(name, desc, basic=(0, 0, 0, 0, 0, 0), foto=(0, 0, 0, 0, 0), warm=0, tint=0, fade=0, cap=0, vib=0, sat=0,
      hsl=None, grade=None, bw=None, curves=None, grao=25, vin=(50, 70, 0)):
    E.append(dict(n=len(E) + 1, cat=K, name=name, desc=desc, basic=basic, warm=warm, tint=tint, fade=fade, cap=cap,
                  vib=vib, sat=sat, hsl=hsl or {}, grade=grade or {}, foto=foto, bw=bw, curves=curves, pacote="Efeitos 50",
                  extra=dict(GrainSize=grao, PostCropVignetteMidpoint=vin[0], PostCropVignetteFeather=vin[1], PostCropVignetteRoundness=vin[2])))


BW = {R: 8, O: 14, Y: 12, G: 0, A: -12, B: -20, P: -4, M: 4}

K = "Brilho e sonho"
e("Sonho", "Brilho difuso e claro. Bonito em retrato.", (.25, -10, -30, 25, 5, 10), (-35, -45, -5, 0, 0), 4, 2, 6)
e("Véu de Luz", "Luz leitosa em toda a cena.", (.30, -20, -45, 35, 0, 20), (-20, -35, -25, 0, 0), 3, fade=10)
e("Aura Dourada", "Halo quente e macio, como sol atrás da pessoa.", (.18, -5, -35, 25, 0, 5), (-25, -35, -10, -12, 0), 24, 3, 6, grade={"S": (30, 14), "H": (45, 28)})
e("Aura Rosa", "Brilho rosado e delicado.", (.22, -8, -30, 25, 0, 8), (-28, -35, -8, 0, 0), 4, 16, 8, grade={"S": (330, 16), "H": (345, 20)})
e("Porcelana", "Pele lisa e clara, com cor suave.", (.35, -5, -30, 25, 8, 5), (-40, -20, 0, 0, 0), 0, 2, 4, sat=-10, hsl={O: (0, -8, 14), R: (4, -10, 10)})
e("Nuvem", "Bem claro, quase flutuando.", (.55, -25, -40, 40, 5, 25), (-20, -30, -20, 18, 0), -3, fade=14, sat=-12)
e("Lua de Mel", "Quente, macio e romântico.", (.15, -8, -35, 25, -5, 8), (-25, -28, -5, -18, 6), 15, 7, 12, 4, grade={"S": (350, 14), "H": (42, 16)})
e("Sereia", "Brilho aquático em turquesa e lilás.", (.15, 0, -30, 25, 0, 0), (-20, -30, -5, 0, 0), -6, 2, 6, vib=14, hsl={B: (-25, 15, 5), A: (-8, 25, 8)}, grade={"S": (185, 34), "H": (300, 18)})
e("Conto de Fadas", "Verde encantado com luz dourada.", (.10, 5, -35, 30, 0, -5), (-20, -35, -5, -25, 0), 8, -2, 6, vib=10, hsl={G: (25, 5, -5), Y: (15, 5, 8)}, grade={"S": (165, 28), "H": (48, 26)})
e("Cristal", "Limpo, brilhante e nítido, sem pesar.", (.25, 12, -40, 30, 22, -5), (25, 8, 14, 0, 0), -4, vib=14)

K = "Névoa e clima"
e("Névoa Leve", "Uma camada fina de neblina.", (.08, -10, -15, 15, -5, 10), (-5, -12, -30, 0, 0), -3, fade=8, sat=-6)
e("Neblina Densa", "Neblina forte, para mata, estrada e serra.", (.10, -25, -10, 25, -10, 25), (-10, -25, -60, 0, 0), -8, fade=22, cap=4, sat=-20, grade={"S": (205, 12)})
e("Calor de Verão", "Ar quente e abafado de tarde de janeiro.", (.12, -12, -25, 18, -5, 10), (-8, -15, -28, 0, 0), 26, 5, 12, grade={"S": (28, 20), "H": (45, 24)})
e("Tempestade", "Céu pesado, frio e ameaçador.", (-.30, 30, -60, 15, 5, -20), (25, 45, 35, -25, 0), -12, sat=-28, hsl={B: (-5, -10, -20)}, grade={"S": (215, 16)})
e("Dia de Chuva", "Azulado, úmido e melancólico.", (-.08, -5, -30, 15, -10, 5), (5, 10, -12, -15, 8), -16, -2, 12, 4, sat=-26, grade={"S": (210, 24), "H": (200, 8)})
e("Poeira da Estrada", "Seco e terroso, com ar de viagem.", (.05, 5, -30, 10, -5, 5), (10, 12, -18, -14, 18), 18, 3, 14, 5, sat=-18, hsl={B: (-10, -35, 5), G: (-40, -30, 0)}, grade={"S": (35, 20), "H": (42, 16)}, grao=35)
e("Inverno no Verão", "Transforma o calor em dia gelado.", (.18, 5, -25, 18, 10, 0), (8, 5, 0, 0, 0), -24, 2, 4, sat=-25, hsl={G: (40, -55, 15), Y: (0, -60, 20)}, grade={"S": (215, 22), "H": (205, 12)})
e("Outono", "Deixa o verde das folhas laranja e dourado.", (.02, 10, -30, 15, 2, -8), (8, 8, 0, -10, 0), 12, 3, 4, vib=6, hsl={G: (-90, 15, 5), Y: (-55, 20, 5), A: (0, -20, 0)}, grade={"H": (40, 12)})
e("Noite Americana", "Foto de dia que parece noite de lua.", (-.85, 10, -55, -5, -25, -15), (0, 10, 0, -30, 0), -26, sat=-38, grade={"S": (225, 24), "M": (220, 10), "H": (210, 14)})
e("Fundo do Mar", "Tudo banhado em azul-esverdeado.", (-.10, 5, -35, 15, -10, -5), (-10, 5, -10, -28, 0), -26, -8, 8, 6, sat=-15, grade={"S": (195, 50), "M": (185, 24), "H": (175, 24)})

K = "Filme e grão"
e("Grão Fino", "Só textura de filme; a cor quase não muda.", (0, 4, -8, 4, 0, 0), (0, 0, 0, 0, 28), fade=3, grao=20)
e("Grão Pesado", "Filme sensível, bem granulado.", (.05, 12, -15, 5, 0, 0), (0, 8, 0, -12, 70), 3, fade=9, sat=-12, grao=48)
e("Filme Vencido", "Cores tortas de um rolo esquecido na gaveta.", (.10, -8, -20, 15, -10, 8), (-10, -8, -8, -15, 45), 8, 15, 24, 14, sat=-16, grade={"S": (295, 28), "H": (60, 28)}, grao=38)
e("Câmera Descartável", "Flash duro, cor viva e cantos escuros.", (.28, 30, -5, -10, 20, -12), (5, 10, 0, -40, 35), 5, -4, 6, vib=16, grade={"S": (170, 16), "H": (50, 8)}, grao=32, vin=(30, 60, 20))
e("Lomo", "Contraste alto, cor saturada e vinheta marcada.", (.05, 40, -15, -5, 15, -25), (8, 15, 5, -58, 15), 4, vib=30, sat=8, grade={"S": (190, 26), "H": (52, 18)}, vin=(28, 60, 30))
e("Processo Cruzado", "Sombras azuis e luzes amarelo-esverdeadas.", (.05, 5, -15, 5, 0, 0), (0, 5, 0, -12, 14), vib=8,
  curves=([0, 64, 128, 192, 255], [0, 45, 132, 215, 255], [0, 58, 138, 210, 252], [42, 82, 122, 165, 205]))
e("Prata Retida", "Pouca cor e muito contraste, visual de cinema duro.", (.05, 38, -25, 5, 10, -18), (18, 28, 0, -15, 22), sat=-55, grade={"S": (205, 7)})
e("VHS", "Fita de videocassete: lavado, mole e com cor vazando.", (.05, -12, -20, 15, -15, 12), (-55, -20, -10, 0, 35), -2, 8, 22, 16, vib=5, sat=14, hsl={R: (-10, 25, 0), B: (15, 20, 0)}, grade={"S": (265, 26), "H": (180, 12)}, grao=60)
e("Jornal", "Preto e branco áspero, com grão grosso.", (.10, 55, -10, 10, 25, -30), (45, 40, 0, 0, 80), fade=5, bw=BW, grao=60)
e("Daguerreótipo", "Retrato do século XIX, com bordas escuras.", (.02, 15, -30, 5, -15, 0), (15, 22, 0, -72, 45), fade=14, cap=14, bw=BW, grade={"S": (32, 32), "M": (38, 18), "H": (46, 26)}, grao=42, vin=(22, 80, 50))

K = "Cor criativa"
e("Laranja e Turquesa", "A dupla do cinema em versão forte.", (0, 20, -30, 12, 5, -12), (5, 12, 4, -12, 0), 6, 0, 4, vib=8, hsl={B: (-45, 15, -10), A: (-5, 15, -8), G: (55, -40, -10), Y: (-35, 5, 0)}, grade={"S": (188, 48), "H": (32, 30)})
e("Neon", "Magenta e ciano de placa luminosa. Ótimo à noite.", (0, 25, -25, 10, 10, -15), (5, 12, 5, -18, 0), -6, 10, 4, vib=28, hsl={B: (20, 25, 0), P: (15, 30, 5), M: (0, 30, 5), G: (60, -10, 0), Y: (-45, 0, 0)}, grade={"S": (255, 52), "H": (315, 32)})
e("Algodão-Doce", "Rosa e azul-bebê em tom pastel.", (.32, -18, -35, 32, 0, 15), (-15, -18, -8, 0, 0), 0, 9, 14, vib=8, hsl={B: (-10, 5, 18), A: (15, 10, 15), G: (50, -40, 15), Y: (-35, -20, 15)}, grade={"S": (215, 26), "H": (335, 28)})
e("Vaporwave", "Roxo e ciano, estética dos anos 80.", (.05, 0, -30, 20, -5, 5), (-10, 0, 0, 0, 10), -6, 18, 16, 4, vib=16, hsl={B: (35, 25, 0), A: (10, 25, 5), G: (70, -20, 0), Y: (-55, 5, 5)}, grade={"S": (270, 56), "H": (320, 34)})
e("Infravermelho", "Folhagem em tons de coral e céu profundo.", (.08, 15, -30, 15, 10, -5), (8, 10, 5, 0, 0), 0, 14, vib=10, hsl={G: (-100, 25, 35), Y: (-100, 20, 30), B: (-20, 10, -20), A: (0, 10, -15)}, grade={"H": (340, 22)})
e("Só o Vermelho", "Tudo em cinza, menos vermelho e laranja; a pele mantém a cor.", (.02, 18, -25, 10, 8, -8), (8, 12, 0, -10, 0), hsl={R: (0, 20, 0), Y: (0, -100, 0), G: (0, -100, 0), A: (0, -100, 0), B: (0, -100, 0), P: (0, -100, 0), M: (0, -40, 0)})
e("Só o Azul", "Mar e céu em cor, o resto em cinza.", (.02, 15, -30, 12, 6, -6), (8, 12, 5, 0, 0), hsl={A: (0, 25, 0), B: (0, 25, -5), R: (0, -100, 0), O: (0, -100, 0), Y: (0, -100, 0), G: (0, -100, 0), P: (0, -60, 0), M: (0, -100, 0)})
e("Marte", "Paisagem vermelha de outro planeta.", (-.05, 25, -35, 10, 5, -10), (20, 22, 8, -20, 0), 32, 12, 4, sat=-10, hsl={B: (0, -85, -15), A: (0, -85, -10), G: (-100, -20, -5), Y: (-60, 15, 0)}, grade={"S": (10, 42), "M": (18, 26), "H": (28, 32)})
e("Cor de Gibi", "Cores chapadas e contorno forte.", (.12, 48, -40, 35, 28, -28), (55, 60, 10, 0, 0), vib=42, sat=18)
e("Solarizado", "Efeito de laboratório: as luzes se invertem.", (0, 10, 0, 0, 0, 0), (0, 15, 0, 0, 10), sat=-20,
  curves=([0, 64, 128, 192, 255], [8, 110, 190, 130, 60], [5, 100, 180, 125, 70], [30, 125, 185, 150, 100]))

K = "Duotone e drama"
e("Duotone Mar", "Duas cores: azul-marinho e verde-água.", (.05, 22, -20, 10, 5, -5), (5, 10, 0, 0, 0), fade=12, bw=BW, grade={"S": (225, 78), "M": (200, 40), "H": (175, 48)})
e("Duotone Pôr do Sol", "Duas cores: roxo e laranja.", (.05, 22, -20, 10, 5, -5), (5, 10, 0, 0, 0), fade=12, bw=BW, grade={"S": (280, 78), "M": (345, 44), "H": (38, 66)})
e("Duotone Selva", "Duas cores: verde-escuro e limão.", (.05, 22, -20, 10, 5, -5), (5, 10, 0, 0, 0), fade=10, bw=BW, grade={"S": (160, 72), "M": (120, 32), "H": (65, 58)})
e("Duotone Pitaya", "Duas cores: vinho e rosa vivo.", (.05, 22, -20, 10, 5, -5), (5, 10, 0, 0, 0), fade=12, bw=BW, grade={"S": (300, 76), "M": (325, 52), "H": (340, 46)})
e("Drama HDR", "Céu e textura no máximo.", (0, 15, -85, 65, 20, -22), (35, 55, 22, -10, 0), vib=16)
e("Areia Riscada", "Realça grãos, pedras, madeira e cascas.", (0, 18, -40, 15, 12, -12), (70, 32, 10, 0, 0), 4, vib=4)
e("Holofote", "Escurece as bordas e puxa o olhar para o centro.", (.18, 15, -20, 5, 8, -10), (5, 10, 0, -80, 0), 4, vin=(18, 85, 40))
e("Moldura Branca", "Bordas que se dissolvem em branco.", (.15, -5, -20, 20, 5, 5), (-8, -10, 0, 85, 0), 2, fade=5, vin=(25, 65, 0))
e("Noir", "Preto e branco de suspense, sombras fechadas.", (-.12, 60, -25, -30, 20, -40), (15, 28, 5, -45, 25), bw={**BW, B: -45, A: -30}, vin=(30, 75, 0))
e("Grafite", "Preto e branco detalhado, como desenho a lápis.", (.30, -15, -60, 60, 20, 5), (80, 65, 0, 0, 12), fade=8, cap=2, bw={R: 15, O: 22, Y: 25, G: 18, A: 5, B: 0, P: 0, M: 5})
EFEITOS = E
