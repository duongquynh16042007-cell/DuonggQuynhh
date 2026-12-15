/* ==========================================================================
   MathHelp — Verified Linear Algebra Numerical Engine
   Covers: RREF & Rank, Projection & Least Squares (Ch.9),
           Symmetric / PD / Cholesky / Norms (Ch.10),
           SVD & Moore-Penrose Pseudoinverse (Ch.11 & Ch.13)
   ========================================================================== */
(function (global) {
  'use strict';

  const TOL = 1e-9;

  function cloneMat(A) {
    return A.map((row) => row.slice());
  }

  function zeros(m, n) {
    return Array.from({ length: m }, () => Array(n).fill(0));
  }

  function eye(n) {
    const I = zeros(n, n);
    for (let i = 0; i < n; i++) I[i][i] = 1;
    return I;
  }

  function transpose(A) {
    const m = A.length;
    const n = A[0].length;
    const T = zeros(n, m);
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        T[j][i] = A[i][j];
      }
    }
    return T;
  }

  function matMul(A, B) {
    const m = A.length;
    const k = A[0].length;
    const n = B[0].length;
    const C = zeros(m, n);
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        let sum = 0;
        for (let t = 0; t < k; t++) sum += A[i][t] * B[t][j];
        C[i][j] = Math.abs(sum) < 1e-12 ? 0 : sum;
      }
    }
    return C;
  }

  function matVec(A, x) {
    return A.map((row) => {
      let s = 0;
      for (let j = 0; j < row.length; j++) s += row[j] * x[j];
      return Math.abs(s) < 1e-12 ? 0 : s;
    });
  }

  function matSub(A, B) {
    return A.map((row, i) => row.map((v, j) => v - B[i][j]));
  }

  function vecSub(u, v) {
    return u.map((x, i) => x - v[i]);
  }

  function dot(u, v) {
    let s = 0;
    for (let i = 0; i < u.length; i++) s += u[i] * v[i];
    return s;
  }

  function norm2(v) {
    return Math.sqrt(dot(v, v));
  }

  function norm1(v) {
    return v.reduce((acc, x) => acc + Math.abs(x), 0);
  }

  function normInf(v) {
    return v.reduce((acc, x) => Math.max(acc, Math.abs(x)), 0);
  }

  function matFrobNorm(A) {
    let sum = 0;
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < A[0].length; j++) sum += A[i][j] * A[i][j];
    }
    return Math.sqrt(sum);
  }

  function matNorm1(A) {
    const m = A.length;
    const n = A[0].length;
    let best = 0;
    for (let j = 0; j < n; j++) {
      let colSum = 0;
      for (let i = 0; i < m; i++) colSum += Math.abs(A[i][j]);
      if (colSum > best) best = colSum;
    }
    return best;
  }

  function matNormInf(A) {
    let best = 0;
    for (let i = 0; i < A.length; i++) {
      const rowSum = norm1(A[i]);
      if (rowSum > best) best = rowSum;
    }
    return best;
  }

  function matNorm21(A) {
    const m = A.length;
    const n = A[0].length;
    let sum = 0;
    for (let j = 0; j < n; j++) {
      let colSq = 0;
      for (let i = 0; i < m; i++) colSq += A[i][j] * A[i][j];
      sum += Math.sqrt(colSq);
    }
    return sum;
  }

  function det(A) {
    const n = A.length;
    if (n === 1) return A[0][0];
    if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const M = cloneMat(A);
    let sign = 1;
    let prod = 1;
    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > maxAbs) {
          maxAbs = Math.abs(M[r][col]);
          pivotRow = r;
        }
      }
      if (maxAbs < TOL) return 0;
      if (pivotRow !== col) {
        const tmp = M[col];
        M[col] = M[pivotRow];
        M[pivotRow] = tmp;
        sign = -sign;
      }
      const pivot = M[col][col];
      prod *= pivot;
      for (let r = col + 1; r < n; r++) {
        const factor = M[r][col] / pivot;
        for (let c = col; c < n; c++) M[r][c] -= factor * M[col][c];
      }
    }
    return sign * prod;
  }

  /**
   * Row-echelon and Reduced Row-Echelon Form with pivot column indices.
   */
  function rref(A) {
    const m = A.length;
    const n = A[0].length;
    const M = cloneMat(A);
    const pivotCols = [];
    let row = 0;

    for (let col = 0; col < n && row < m; col++) {
      let pivotRow = row;
      let maxAbs = Math.abs(M[row][col]);
      for (let r = row + 1; r < m; r++) {
        if (Math.abs(M[r][col]) > maxAbs) {
          maxAbs = Math.abs(M[r][col]);
          pivotRow = r;
        }
      }
      if (maxAbs < 1e-8) continue;

      if (pivotRow !== row) {
        const tmp = M[row];
        M[row] = M[pivotRow];
        M[pivotRow] = tmp;
      }

      const piv = M[row][col];
      for (let c = col; c < n; c++) M[row][c] /= piv;

      for (let r = 0; r < m; r++) {
        if (r === row) continue;
        const factor = M[r][col];
        if (Math.abs(factor) > 1e-12) {
          for (let c = col; c < n; c++) M[r][c] -= factor * M[row][c];
        }
      }

      pivotCols.push(col);
      row++;
    }

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (Math.abs(M[i][j]) < 1e-10) M[i][j] = 0;
      }
    }

    const pivotSet = new Set(pivotCols);
    const freeCols = [];
    for (let c = 0; c < n; c++) {
      if (!pivotSet.has(c)) freeCols.push(c);
    }

    return {
      rref: M,
      pivotCols,
      freeCols,
      rank: pivotCols.length
    };
  }

  function solveSquare(A, b) {
    const n = A.length;
    const M = A.map((row, i) => row.concat([b[i]]));

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > maxAbs) {
          maxAbs = Math.abs(M[r][col]);
          pivotRow = r;
        }
      }
      if (maxAbs < 1e-10) {
        return { ok: false, x: null };
      }
      if (pivotRow !== col) {
        const tmp = M[col];
        M[col] = M[pivotRow];
        M[pivotRow] = tmp;
      }
      const piv = M[col][col];
      for (let c = col; c <= n; c++) M[col][c] /= piv;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
      }
    }

    const x = M.map((row) => (Math.abs(row[n]) < 1e-11 ? 0 : row[n]));
    return { ok: true, x };
  }

  function invertSquare(A) {
    const n = A.length;
    const aug = A.map((row, i) => {
      const idRow = Array(n).fill(0);
      idRow[i] = 1;
      return row.concat(idRow);
    });

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(aug[col][col]);
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(aug[r][col]) > maxAbs) {
          maxAbs = Math.abs(aug[r][col]);
          pivotRow = r;
        }
      }
      if (maxAbs < 1e-10) return { ok: false, inv: null };
      if (pivotRow !== col) {
        const tmp = aug[col];
        aug[col] = aug[pivotRow];
        aug[pivotRow] = tmp;
      }
      const piv = aug[col][col];
      for (let c = 0; c < 2 * n; c++) aug[col][c] /= piv;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = aug[r][col];
        for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[col][c];
      }
    }

    const inv = aug.map((row) =>
      row.slice(n).map((v) => (Math.abs(v) < 1e-11 ? 0 : v))
    );
    return { ok: true, inv };
  }

  /**
   * Real Symmetric Eigen-decomposition via Classical Jacobi Rotations.
   * Guaranteed orthonormal eigenvectors even for repeated eigenvalues.
   */
  function jacobiEigen(S) {
    const n = S.length;
    const A = cloneMat(S);
    const V = eye(n);

    for (let iter = 0; iter < 120; iter++) {
      let p = 0;
      let q = 1;
      let maxVal = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const av = Math.abs(A[i][j]);
          if (av > maxVal) {
            maxVal = av;
            p = i;
            q = j;
          }
        }
      }
      if (maxVal < 1e-12) break;

      const app = A[p][p];
      const aqq = A[q][q];
      const apq = A[p][q];
      const tau = (aqq - app) / (2 * apq);
      const t =
        tau >= 0
          ? 1 / (tau + Math.sqrt(1 + tau * tau))
          : -1 / (-tau + Math.sqrt(1 + tau * tau));
      const c = 1 / Math.sqrt(1 + t * t);
      const s = t * c;

      for (let k = 0; k < n; k++) {
        if (k !== p && k !== q) {
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = c * akp - s * akq;
          A[p][k] = A[k][p];
          A[k][q] = s * akp + c * akq;
          A[q][k] = A[k][q];
        }
      }

      A[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
      A[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
      A[p][q] = 0;
      A[q][p] = 0;

      for (let k = 0; k < n; k++) {
        const vkp = V[k][p];
        const vkq = V[k][q];
        V[k][p] = c * vkp - s * vkq;
        V[k][q] = s * vkp + c * vkq;
      }
    }

    const pairs = [];
    for (let i = 0; i < n; i++) {
      const vec = [];
      for (let r = 0; r < n; r++) vec.push(V[r][i]);
      // Deterministic sign: make first significant entry positive
      for (let r = 0; r < n; r++) {
        if (Math.abs(vec[r]) > 1e-7) {
          if (vec[r] < 0) {
            for (let k = 0; k < n; k++) vec[k] = -vec[k];
          }
          break;
        }
      }
      const val = Math.abs(A[i][i]) < 1e-11 ? 0 : A[i][i];
      pairs.push({ value: val, vector: vec });
    }

    pairs.sort((a, b) => b.value - a.value);

    const Q = zeros(n, n);
    const values = [];
    for (let j = 0; j < n; j++) {
      values.push(pairs[j].value);
      for (let i = 0; i < n; i++) {
        Q[i][j] = Math.abs(pairs[j].vector[i]) < 1e-12 ? 0 : pairs[j].vector[i];
      }
    }

    return { values, Q, vectors: pairs.map((p) => p.vector) };
  }

  /**
   * Complete an orthonormal basis of R^dim given existing orthonormal columns.
   */
  function completeOrthonormalBasis(existingCols, dim) {
    const cols = existingCols.map((c) => c.slice());

    for (let basisIdx = 0; basisIdx < dim && cols.length < dim; basisIdx++) {
      const cand = Array(dim).fill(0);
      cand[basisIdx] = 1;
      for (let k = 0; k < cols.length; k++) {
        const proj = dot(cand, cols[k]);
        for (let i = 0; i < dim; i++) cand[i] -= proj * cols[k][i];
      }
      const nrm = norm2(cand);
      if (nrm > 1e-7) {
        cols.push(cand.map((v) => v / nrm));
      }
    }

    return cols;
  }

  /**
   * Full Real SVD A = U * Sigma * V^T + Moore-Penrose A+ = V * Sigma+ * U^T
   */
  function svd(A) {
    const m = A.length;
    const n = A[0].length;
    const At = transpose(A);
    const AtA = matMul(At, A);
    const eig = jacobiEigen(AtA);

    const V = eig.Q;
    const vCols = eig.vectors;
    const kMin = Math.min(m, n);
    const rawSigmas = [];
    for (let i = 0; i < kMin; i++) {
      const lam = Math.max(0, eig.values[i]);
      rawSigmas.push(Math.sqrt(lam));
    }

    const sigmaMax = rawSigmas.length ? rawSigmas[0] : 0;
    const rankTol = Math.max(1e-7, sigmaMax * 1e-7);
    let rank = 0;
    const sigmas = rawSigmas.map((s) => {
      if (s > rankTol) {
        rank++;
        return s;
      }
      return 0;
    });

    // Build first `rank` columns of U via u_i = (1 / sigma_i) * A * v_i
    const uColsRaw = [];
    for (let i = 0; i < rank; i++) {
      const av = matVec(A, vCols[i]);
      const u = av.map((val) => val / sigmas[i]);
      // Modified Gram-Schmidt against previous u columns for tight accuracy
      for (let j = 0; j < uColsRaw.length; j++) {
        const d = dot(u, uColsRaw[j]);
        for (let r = 0; r < m; r++) u[r] -= d * uColsRaw[j][r];
      }
      const nrm = norm2(u);
      uColsRaw.push(nrm > 1e-12 ? u.map((val) => val / nrm) : u);
    }

    const uCols = completeOrthonormalBasis(uColsRaw, m);
    const U = zeros(m, m);
    for (let j = 0; j < m; j++) {
      for (let i = 0; i < m; i++) {
        U[i][j] = Math.abs(uCols[j][i]) < 1e-12 ? 0 : uCols[j][i];
      }
    }

    const Sigma = zeros(m, n);
    const SigmaPlus = zeros(n, m);
    for (let i = 0; i < rank; i++) {
      Sigma[i][i] = sigmas[i];
      SigmaPlus[i][i] = 1 / sigmas[i];
    }

    const Vt = transpose(V);
    const Ut = transpose(U);
    const ARecon = matMul(matMul(U, Sigma), Vt);
    const reconErr = matFrobNorm(matSub(A, ARecon));
    const uOrthErr = matFrobNorm(matSub(matMul(Ut, U), eye(m)));
    const vOrthErr = matFrobNorm(matSub(matMul(Vt, V), eye(n)));

    const APlus = matMul(matMul(V, SigmaPlus), Ut);

    // Verify 4 Moore-Penrose axioms
    const AAPlus = matMul(A, APlus);
    const APlusA = matMul(APlus, A);
    const mpChecks = {
      cond1: matFrobNorm(matSub(matMul(AAPlus, A), A)), // A A+ A = A
      cond2: matFrobNorm(matSub(matMul(APlusA, APlus), APlus)), // A+ A A+ = A+
      cond3: matFrobNorm(matSub(transpose(AAPlus), AAPlus)), // (A A+)^T = A A+
      cond4: matFrobNorm(matSub(transpose(APlusA), APlusA)) // (A+ A)^T = A+ A
    };

    // Detect special pseudoinverse case (Ch.13)
    let specialCase = 'Trường hợp tổng quát: tính trực tiếp qua SVD (A⁺ = VΣ⁺Uᵀ).';
    if (rank === 0) {
      specialCase = 'Ma trận không Oₘₓₙ ⇒ A⁺ = Oₙₓₘ.';
    } else if (m === n && rank === n) {
      specialCase = 'Ma trận vuông khả nghịch (r(A) = m = n) ⇒ A⁺ trùng với ma trận nghịch đảo thông thường A⁻¹.';
    } else if (rank === 1) {
      specialCase = 'Ma trận hạng 1 (r(A) = 1): A = σ₁u₁v₁ᵀ ⇒ A⁺ = (1/σ₁)v₁u₁ᵀ.';
    } else if (rank === n && m > n) {
      specialCase = 'Đủ hạng cột (r(A) = n < m): tồn tại nghịch đảo trái A⁺ = (AᵀA)⁻¹Aᵀ.';
    } else if (rank === m && n > m) {
      specialCase = 'Đủ hạng hàng (r(A) = m < n): tồn tại nghịch đảo phải A⁺ = Aᵀ(AAᵀ)⁻¹.';
    }

    return {
      m,
      n,
      rank,
      AtA,
      eigenvaluesAtA: eig.values,
      sigmas,
      U,
      Sigma,
      V,
      Vt,
      SigmaPlus,
      APlus,
      AAPlus,
      APlusA,
      reconErr,
      uOrthErr,
      vOrthErr,
      mpChecks,
      specialCase,
      subspaces: {
        colSpace: uCols.slice(0, rank),
        leftNull: uCols.slice(rank),
        rowSpace: vCols.slice(0, rank),
        nullSpace: vCols.slice(rank)
      }
    };
  }

  /**
   * Projection of b onto C(A) & Least Squares for A x = b (Ch.9 + Ch.13 link)
   * Explicitly guards against inverting A^T A when rank(A) < n.
   */
  function analyzeProjection(A, b) {
    const m = A.length;
    const n = A[0].length;
    const rrefRes = rref(A);
    const rank = rrefRes.rank;
    const pivotCols = rrefRes.pivotCols;
    const freeCols = rrefRes.freeCols;

    const At = transpose(A);
    const AtA = matMul(At, A);
    const Atb = matVec(At, b);

    if (rank === 0) {
      const p = Array(m).fill(0);
      const e = b.slice();
      return {
        caseType: 'zero',
        rank: 0,
        m,
        n,
        pivotCols,
        freeCols,
        AtA,
        Atb,
        p,
        e,
        errNorm: norm2(e),
        errSq: dot(e, e),
        orthResidual: 0,
        P: zeros(m, m),
        xHatUnique: null,
        xMinNorm: Array(n).fill(0)
      };
    }

    const fullColumnRank = rank === n;

    if (fullColumnRank) {
      const sol = solveSquare(AtA, Atb);
      const invAtA = invertSquare(AtA);
      const xHat = sol.x;
      const p = matVec(A, xHat);
      const e = vecSub(b, p);
      const P = invAtA.ok ? matMul(matMul(A, invAtA.inv), At) : null;
      const orthResidual = norm2(matVec(At, e));

      return {
        caseType: 'full_column_rank',
        rank,
        m,
        n,
        pivotCols,
        freeCols,
        AtA,
        Atb,
        D: A,
        DtD: AtA,
        Dtb: Atb,
        xHatUnique: xHat,
        xPivotParticular: xHat,
        xMinNorm: xHat,
        p,
        e,
        errNorm: norm2(e),
        errSq: dot(e, e),
        orthResidual,
        P
      };
    }

    // Rank-deficient (r(A) < n): DO NOT invert A^T A!
    // Follow Ch.9 TH2: extract pivot columns into D (m x r), solve D^T D x_D = D^T b
    const D = A.map((row) => pivotCols.map((c) => row[c]));
    const Dt = transpose(D);
    const DtD = matMul(Dt, D);
    const Dtb = matVec(Dt, b);
    const solD = solveSquare(DtD, Dtb);
    const invDtD = invertSquare(DtD);
    const xD = solD.x;
    const p = matVec(D, xD);
    const e = vecSub(b, p);
    const P = invDtD.ok ? matMul(matMul(D, invDtD.inv), Dt) : null;
    const orthResidual = norm2(matVec(At, e));

    // Particular solution in R^n obtained by setting free variables = 0
    const xPivotParticular = Array(n).fill(0);
    pivotCols.forEach((colIdx, idx) => {
      xPivotParticular[colIdx] = xD[idx];
    });

    // Minimum-norm least-squares solution via Moore-Penrose pseudoinverse (Ch.13)
    const svdRes = svd(A);
    const xMinNorm = matVec(svdRes.APlus, b);

    return {
      caseType: 'rank_deficient',
      rank,
      m,
      n,
      pivotCols,
      freeCols,
      AtA,
      Atb,
      D,
      DtD,
      Dtb,
      xD,
      xHatUnique: null,
      xPivotParticular,
      xMinNorm,
      p,
      e,
      errNorm: norm2(e),
      errSq: dot(e, e),
      orthResidual,
      P
    };
  }

  /**
   * Polynomial Least Squares Fitting (degree 1 or 2) for data points (t_i, y_i)
   */
  function fitPolynomial(points, degree) {
    const distinctT = new Set(points.map((pt) => Number(pt.t.toFixed(8))));
    if (points.length < degree + 1) {
      return {
        ok: false,
        error: 'Cần ít nhất ' + (degree + 1) + ' điểm dữ liệu để khớp đa thức bậc ' + degree + '.'
      };
    }
    if (distinctT.size < degree + 1) {
      return {
        ok: false,
        error: 'Cần ít nhất ' + (degree + 1) + ' giá trị tᵢ phân biệt để ma trận thiết kế A đủ hạng cột (nếu không, AᵀA không khả nghịch).'
      };
    }

    const A = points.map((pt) => {
      const row = [];
      for (let p = 0; p <= degree; p++) row.push(Math.pow(pt.t, p));
      return row;
    });
    const b = points.map((pt) => pt.y);
    const proj = analyzeProjection(A, b);
    if (proj.caseType !== 'full_column_rank') {
      return {
        ok: false,
        error: 'Ma trận thiết kế bị thiếu hạng cột nên không thể xác định bộ hệ số duy nhất.'
      };
    }

    return {
      ok: true,
      degree,
      A,
      b,
      AtA: proj.AtA,
      Atb: proj.Atb,
      coeffs: proj.xHatUnique,
      fittedY: proj.p,
      errors: proj.e,
      sse: proj.errSq,
      rmse: Math.sqrt(proj.errSq / points.length)
    };
  }

  /**
   * Symmetric, Definite, Cholesky (LL^T & L1 D L1^T), Leading Minors, Gaussian Pivots & Matrix Norms (Ch.10)
   */
  function analyzeSymmetricAndDefinite(A) {
    const n = A.length;
    let maxAsym = 0;
    const As = zeros(n, n);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        maxAsym = Math.max(maxAsym, Math.abs(A[i][j] - A[j][i]));
        As[i][j] = 0.5 * (A[i][j] + A[j][i]);
      }
    }
    const isSymmetric = maxAsym < 1e-8;

    // Eigenvalues of symmetric part A_s (determines quadratic form sign for ALL real square matrices!)
    const eig = jacobiEigen(As);
    const eigs = eig.values;

    const allPos = eigs.every((v) => v > 1e-8);
    const allNonNeg = eigs.every((v) => v >= -1e-8);
    const allNeg = eigs.every((v) => v < -1e-8);
    const allNonPos = eigs.every((v) => v <= 1e-8);

    let classification;
    let classCode;
    if (allPos) {
      classification = 'Xác định dương (Positive Definite)';
      classCode = 'PD';
    } else if (allNonNeg) {
      classification = 'Bán xác định dương (Positive Semi-definite)';
      classCode = 'PSD';
    } else if (allNeg) {
      classification = 'Xác định âm (Negative Definite)';
      classCode = 'ND';
    } else if (allNonPos) {
      classification = 'Bán xác định âm (Negative Semi-definite)';
      classCode = 'NSD';
    } else {
      classification = 'Không xác định dấu (Indefinite)';
      classCode = 'INDEF';
    }

    // Leading principal minors of A_s
    const minors = [];
    for (let k = 1; k <= n; k++) {
      const sub = As.slice(0, k).map((row) => row.slice(0, k));
      minors.push(det(sub));
    }

    // Gaussian elimination without row swaps on A_s (Ch.10 criterion 3)
    const U = cloneMat(As);
    const gaussPivots = [];
    let noSwapFailed = false;
    for (let k = 0; k < n; k++) {
      if (Math.abs(U[k][k]) < 1e-10) {
        gaussPivots.push(0);
        noSwapFailed = true;
        break;
      }
      gaussPivots.push(U[k][k]);
      for (let r = k + 1; r < n; r++) {
        const f = U[r][k] / U[k][k];
        for (let c = k; c < n; c++) U[r][c] -= f * U[k][c];
      }
    }

    // Cholesky if symmetric AND positive definite
    let cholesky = null;
    if (isSymmetric && classCode === 'PD') {
      const L = zeros(n, n);
      let ok = true;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j <= i; j++) {
          let sum = 0;
          for (let k = 0; k < j; k++) sum += L[i][k] * L[j][k];
          if (i === j) {
            const diff = A[i][i] - sum;
            if (diff <= 1e-10) {
              ok = false;
              break;
            }
            L[i][j] = Math.sqrt(diff);
          } else {
            L[i][j] = (A[i][j] - sum) / L[j][j];
          }
        }
        if (!ok) break;
      }

      if (ok) {
        const Lt = transpose(L);
        const L1 = zeros(n, n);
        const D = zeros(n, n);
        for (let j = 0; j < n; j++) {
          D[j][j] = L[j][j] * L[j][j];
          for (let i = j; i < n; i++) {
            L1[i][j] = L[i][j] / L[j][j];
          }
        }
        const checkErr = matFrobNorm(matSub(A, matMul(L, Lt)));
        cholesky = { L, Lt, L1, D, checkErr };
      }
    }

    // All 5 matrix norms from Ch.10
    const svdInfo = svd(A);
    const norms = {
      norm1: matNorm1(A),
      normInf: matNormInf(A),
      norm2: svdInfo.sigmas.length ? svdInfo.sigmas[0] : 0,
      norm21: matNorm21(A),
      normF: matFrobNorm(A)
    };

    return {
      n,
      isSymmetric,
      maxAsym,
      As,
      eigenvalues: eigs,
      Q: eig.Q,
      eigenvectors: eig.vectors,
      classification,
      classCode,
      minors,
      gaussPivots,
      noSwapFailed,
      U,
      cholesky,
      norms
    };
  }

  global.MathEngine = {
    zeros,
    eye,
    transpose,
    matMul,
    matVec,
    matSub,
    vecSub,
    dot,
    norm1,
    norm2,
    normInf,
    matFrobNorm,
    matNorm1,
    matNormInf,
    matNorm21,
    det,
    rref,
    solveSquare,
    invertSquare,
    jacobiEigen,
    svd,
    analyzeProjection,
    fitPolynomial,
    analyzeSymmetricAndDefinite
  };
})(window);
