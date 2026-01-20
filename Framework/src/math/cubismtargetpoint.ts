/**
 * Copyright(c) Live2D Inc. All rights reserved.
 *
 * Use of this source code is governed by the Live2D Open Software license
 * that can be found at https://www.live2d.com/eula/live2d-open-software-license-agreement_en.html.
 */

import { CubismMath } from './cubismmath';

const FrameRate = 30;
const Epsilon = 0.01;

/**
 * 脸部朝向控制功能
 *
 * 提供脸部朝向控制功能的类。
 */
export class CubismTargetPoint {
  /**
   * 构造函数
   */
  public constructor() {
    this._faceTargetX = 0.0;
    this._faceTargetY = 0.0;
    this._faceX = 0.0;
    this._faceY = 0.0;
    this._faceVX = 0.0;
    this._faceVY = 0.0;
    this._lastTimeSeconds = 0.0;
    this._userTimeSeconds = 0.0;
  }

  /**
   * 更新处理
   */
  public update(deltaTimeSeconds: number): void {
    // 累加Delta时间
    this._userTimeSeconds += deltaTimeSeconds;

    // 从中央向左右摆头时的平均速度是秒速。考虑到加速和减速，将最大速度设为其2倍
    // 将脸部摆动幅度设为中央（0.0），左右（+-1.0）
    const faceParamMaxV: number = 40.0 / 10.0; // 7.5秒移动40份(5.3/sc)
    const maxV: number = (faceParamMaxV * 1.0) / FrameRate; // 每帧可变化的速度上限

    if (this._lastTimeSeconds == 0.0) {
      this._lastTimeSeconds = this._userTimeSeconds;
      return;
    }

    const deltaTimeWeight: number =
      (this._userTimeSeconds - this._lastTimeSeconds) * FrameRate;
    this._lastTimeSeconds = this._userTimeSeconds;

    // 达到最大速度所需的时间
    const timeToMaxSpeed = 0.15;
    const frameToMaxSpeed: number = timeToMaxSpeed * FrameRate; // 秒 * 帧/秒
    const maxA: number = (deltaTimeWeight * maxV) / frameToMaxSpeed; // 每帧的加速度

    // 目标方向为(dx, dy)方向的向量
    const dx: number = this._faceTargetX - this._faceX;
    const dy: number = this._faceTargetY - this._faceY;

    if (CubismMath.abs(dx) <= Epsilon && CubismMath.abs(dy) <= Epsilon) {
      return; // 无变化
    }

    // 如果大于最大速度，则降低速度
    const d: number = CubismMath.sqrt(dx * dx + dy * dy);

    // 前进方向的最大速度向量
    const vx: number = (maxV * dx) / d;
    const vy: number = (maxV * dy) / d;

    // 计算从当前速度到新速度的变化（加速度）
    let ax: number = vx - this._faceVX;
    let ay: number = vy - this._faceVY;

    const a: number = CubismMath.sqrt(ax * ax + ay * ay);

    // 加速时
    if (a < -maxA || a > maxA) {
      ax *= maxA / a;
      ay *= maxA / a;
    }

    // 将加速度加到原始速度上作为新速度
    this._faceVX += ax;
    this._faceVY += ay;

    // 当接近目标方向时，为了平滑减速的处理
    // 根据设定的加速度可以停止的距离和速度的关系
    // 计算当前可能的最大速度，如果超过则降低速度
    // ※本来人类可以通过肌肉力量调整力（加速度），自由度更高，但这里采用了简单的处理
    {
      // 加速度、速度、距离的关系式。
      //            2  6           2               3
      //      sqrt(a  t  + 16 a h t  - 8 a h) - a t
      // v = --------------------------------------
      //                    2
      //                 4 t  - 2
      // (t=1)
      // 	时刻t预先根据1/60（帧率，无单位）考虑加速度和速度
      // 	因此可以设t=1并消除（※未验证）

      const maxV: number =
        0.5 *
        (CubismMath.sqrt(maxA * maxA + 16.0 * maxA * d - 8.0 * maxA * d) -
          maxA);
      const curV: number = CubismMath.sqrt(
        this._faceVX * this._faceVX + this._faceVY * this._faceVY
      );

      if (curV > maxV) {
        // 当当前速度 > 最大速度时，减速至最大速度
        this._faceVX *= maxV / curV;
        this._faceVY *= maxV / curV;
      }
    }

    this._faceX += this._faceVX;
    this._faceY += this._faceVY;
  }

  /**
   * 获取X轴脸部朝向的值
   *
   * @return X轴脸部朝向的值（-1.0 ~ 1.0）
   */
  public getX(): number {
    return this._faceX;
  }

  /**
   * 获取Y轴脸部朝向的值
   *
   * @return Y轴脸部朝向的值（-1.0 ~ 1.0）
   */
  public getY(): number {
    return this._faceY;
  }

  /**
   * 设置脸部朝向的目标值
   *
   * @param x X轴脸部朝向的值（-1.0 ~ 1.0）
   * @param y Y轴脸部朝向的值（-1.0 ~ 1.0）
   */
  public set(x: number, y: number): void {
    this._faceTargetX = x;
    this._faceTargetY = y;
  }

  private _faceTargetX: number; // 脸部朝向的X目标值（逐渐接近此值）
  private _faceTargetY: number; // 脸部朝向的Y目标值（逐渐接近此值）
  private _faceX: number; // 脸部朝向X（-1.0 ~ 1.0）
  private _faceY: number; // 脸部朝向Y（-1.0 ~ 1.0）
  private _faceVX: number; // 脸部朝向的变化速度X
  private _faceVY: number; // 脸部朝向的变化速度Y
  private _lastTimeSeconds: number; // 上次执行时间[秒]
  private _userTimeSeconds: number; // Delta时间累积值[秒]
}

// Namespace definition for compatibility.
import * as $ from './cubismtargetpoint';
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Live2DCubismFramework {
  export const CubismTargetPoint = $.CubismTargetPoint;
  export type CubismTargetPoint = $.CubismTargetPoint;
}
