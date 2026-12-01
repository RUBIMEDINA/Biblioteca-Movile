const portadaPredeterminada = require('../images/portada-prueba.jpg');
const portadaCleanCode = require('../images/cleancode.jpg');
const portadaPragmatic = require('../images/thepramatic.jpg');
const portadaCien = require('../images/cien.jpg');
const portadaDesign = require('../images/thedesign.jpg');
const portadaDont = require('../images/dont.jpg');
const portadaJavaScript = require('../images/java.jpg');
const portadaLean = require('../images/thelean.png');
const portadaAlgo = require('../images/algo.jpg');
const portada1984 = require('../images/1984.jpg');
const portadaMicroservicios = require('../images/microservicios.jpg');
const portadaRedesKurose = require('../images/redes-kurose.jpg');
const portadaRedesTanenbaum = require('../images/redes-tanenbaum.jpg');
const portadaBasesDatos = require('../images/bases-datos.jpg');
const portadaPatrones = require('../images/patrones-diseno.jpg');
const portadaJavaEficaz = require('../images/java-eficaz.jpg');
const portadaLearningReact = require('../images/learning-react.jpg');
const portadaMatematicas = require('../images/matematicas-discretas.jpg');
 const portadaMongo = require('../images/mongodb.jpg');
 const portadaPedroParamo = require('../images/pedro-paramo.jpg');
 const portadaPoesia = require('../images/poesia-completa.jpg');
 const portadaArbolDiana = require('../images/arbol-de-diana.jpg');
 const portadaYaNoSera = require('../images/ya-no-sera.jpg');
 const portadaLunaPluton = require('../images/luna-de-pluton-2.jpg');
 const portadaPrincipito = require('../images/el-principito.jpg');

const normalizar = (texto = '') =>
  texto
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const portadas = {
  'clean code': portadaCleanCode,
  'codigo limpio': portadaCleanCode,
  'codigo limpio (edicion revisada)': portadaCleanCode,
  'the pragmatic programmer': portadaPragmatic,
  'el programador pragmatico': portadaPragmatic,
  'cien anos de soledad': portadaCien,
  'the design of everyday things': portadaDesign,
  "don't make me think": portadaDont,
  'eloquent javascript': portadaJavaScript,
  'javascript elocuente': portadaJavaScript,
  'the lean startup': portadaLean,
  'el alquimista': portadaAlgo,
  'introduction to algorithms': portadaAlgo,
  'introduccion a los algoritmos': portadaAlgo,
};

export const obtenerPortada = (titulo) =>
  portadas[normalizar(titulo)] || portadaPredeterminada;