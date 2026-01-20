/**
 * Copyright(c) Live2D Inc. All rights reserved.
 *
 * Use of this source code is governed by the Live2D Open Software license
 * that can be found at https://www.live2d.com/eula/live2d-open-software-license-agreement_en.html.
 */

import { CubismMatrix44 } from '../math/cubismmatrix44';
import { CubismModel } from '../model/cubismmodel';
import { csmRect } from '../type/csmrectf';
import { ICubismClippingManager } from './cubismclippingmanager';

/**
 * 处理模型绘制的渲染器
 *
 * 在子类中编写依赖环境的绘制指令。
 */
export abstract class CubismRenderer {
  /**
   * 生成并获取渲染器实例
   *
   * @return 渲染器实例
   */
  public static create(): CubismRenderer {
    return null;
  }

  /**
   * 释放渲染器实例
   */
  public static delete(renderer: CubismRenderer): void {
    renderer = null;
  }

  /**
   * 执行渲染器的初始化处理
   * 可以从传递的参数模型中提取初始化渲染器所需的信息
   * @param model 模型实例
   */
  public initialize(model: CubismModel): void {
    this._model = model;
  }

  /**
   * 绘制模型
   */
  public drawModel(): void {
    if (this.getModel() == null) return;

    this.saveProfile();

    this.doDrawModel();

    this.restoreProfile();
  }

  /**
   * 设置 Model-View-Projection 矩阵
   * 数组将被复制，因此原来的数组可以在外部销毁
   * @param matrix44 Model-View-Projection 矩阵
   */
  public setMvpMatrix(matrix44: CubismMatrix44): void {
    this._mvpMatrix4x4.setMatrix(matrix44.getArray());
  }

  /**
   * 获取 Model-View-Projection 矩阵
   * @return Model-View-Projection 矩阵
   */
  public getMvpMatrix(): CubismMatrix44 {
    return this._mvpMatrix4x4;
  }

  /**
   * 设置模型颜色
   * 指定各颜色在0.0~1.0之间（1.0为标准状态）
   * @param red 红色通道值
   * @param green 绿色通道值
   * @param blue 蓝色通道值
   * @param alpha α通道值
   */
  public setModelColor(
    red: number,
    green: number,
    blue: number,
    alpha: number
  ): void {
    if (red < 0.0) {
      red = 0.0;
    } else if (red > 1.0) {
      red = 1.0;
    }

    if (green < 0.0) {
      green = 0.0;
    } else if (green > 1.0) {
      green = 1.0;
    }

    if (blue < 0.0) {
      blue = 0.0;
    } else if (blue > 1.0) {
      blue = 1.0;
    }

    if (alpha < 0.0) {
      alpha = 0.0;
    } else if (alpha > 1.0) {
      alpha = 1.0;
    }

    this._modelColor.r = red;
    this._modelColor.g = green;
    this._modelColor.b = blue;
    this._modelColor.a = alpha;
  }

  /**
   * 获取模型颜色
   * 指定各颜色在0.0~1.0之间(1.0为标准状态)
   *
   * @return RGBA颜色信息
   */
  public getModelColor(): CubismTextureColor {
    return JSON.parse(JSON.stringify(this._modelColor));
  }

  /**
   * 计算考虑透明度的模型颜色。
   *
   * @param opacity 透明度
   *
   * @return RGBA颜色信息
   */
  getModelColorWithOpacity(opacity: number): CubismTextureColor {
    const modelColorRGBA: CubismTextureColor = this.getModelColor();
    modelColorRGBA.a *= opacity;
    if (this.isPremultipliedAlpha()) {
      modelColorRGBA.r *= modelColorRGBA.a;
      modelColorRGBA.g *= modelColorRGBA.a;
      modelColorRGBA.b *= modelColorRGBA.a;
    }
    return modelColorRGBA;
  }

  /**
   * 设置预乘α的启用/禁用
   * 启用设为true，禁用设为false
   */
  public setIsPremultipliedAlpha(enable: boolean): void {
    this._isPremultipliedAlpha = enable;
  }

  /**
   * 获取预乘α的启用/禁用
   * @return true 预乘α启用
   * @return false 预乘α禁用
   */
  public isPremultipliedAlpha(): boolean {
    return this._isPremultipliedAlpha;
  }

  /**
   * 设置剔除（单面绘制）的启用/禁用。
   * 启用设为true，禁用设为false
   */
  public setIsCulling(culling: boolean): void {
    this._isCulling = culling;
  }

  /**
   * 获取剔除（单面绘制）的启用/禁用。
   * @return true 剔除启用
   * @return false 剔除禁用
   */
  public isCulling(): boolean {
    return this._isCulling;
  }

  /**
   * 设置纹理各向异性过滤参数
   * 参数值的影响程度取决于渲染器的实现
   * @param n 参数值
   */
  public setAnisotropy(n: number): void {
    this._anisotropy = n;
  }

  /**
   * 获取纹理各向异性过滤参数
   * @return 各向异性过滤参数
   */
  public getAnisotropy(): number {
    return this._anisotropy;
  }

  /**
   * 获取要渲染的模型
   * @return 要渲染的模型
   */
  public getModel(): CubismModel {
    return this._model;
  }

  /**
   * 更改蒙版绘制方式。
   * 为false时，将蒙版分割为一张纹理进行渲染（默认）
   * 速度快，但蒙版数量上限为36，质量较低
   * 为true时，在绘制部件前每次重绘所需的蒙版
   * 渲染质量高，但绘制处理负载增加
   * @param high 是否切换到高精度蒙版？
   */
  public useHighPrecisionMask(high: boolean): void {
    this._useHighPrecisionMask = high;
  }

  /**
   * 获取蒙版绘制方式
   * @return true 高精度方式
   * @return false 默认
   */
  public isUsingHighPrecisionMask(): boolean {
    return this._useHighPrecisionMask;
  }

  /**
   * 构造函数
   */
  protected constructor() {
    this._isCulling = false;
    this._isPremultipliedAlpha = false;
    this._anisotropy = 0.0;
    this._model = null;
    this._modelColor = new CubismTextureColor();
    this._useHighPrecisionMask = false;

    // 初始化为单位矩阵
    this._mvpMatrix4x4 = new CubismMatrix44();
    this._mvpMatrix4x4.loadIdentity();
  }

  /**
   * 模型绘制的实现
   */
  public abstract doDrawModel(): void;

  /**
   * 保持模型绘制前的渲染器状态
   */
  protected abstract saveProfile(): void;

  /**
   * 恢复模型绘制前的渲染器状态
   */
  protected abstract restoreProfile(): void;

  /**
   * 释放渲染器持有的静态资源
   */
  public static staticRelease: any;

  protected _mvpMatrix4x4: CubismMatrix44; // Model-View-Projection 矩阵
  protected _modelColor: CubismTextureColor; // 模型本身的颜色（RGBA）
  protected _isCulling: boolean; // 如果剔除启用为true
  protected _isPremultipliedAlpha: boolean; // 如果是预乘α为true
  protected _anisotropy: any; // 纹理各向异性过滤参数
  protected _model: CubismModel; // 渲染目标模型
  protected _useHighPrecisionMask: boolean; // false的情况下，汇总绘制蒙版；true的情况下，每次绘制部件都重绘蒙版
}

export enum CubismBlendMode {
  CubismBlendMode_Normal = 0, // 通常
  CubismBlendMode_Additive = 1, // 加法
  CubismBlendMode_Multiplicative = 2 // 乘法
}

/**
 * 用于以RGBA处理纹理颜色的类
 */
export class CubismTextureColor {
  /**
   * 构造函数
   */
  constructor(r = 1.0, g = 1.0, b = 1.0, a = 1.0) {
    this.r = r;
    this.g = g;
    this.b = b;
    this.a = a;
  }

  r: number; // 红色通道
  g: number; // 绿色通道
  b: number; // 蓝色通道
  a: number; // α通道
}

/**
 * 剪辑蒙版上下文
 */
export abstract class CubismClippingContext {
  /**
   * 带参数的构造函数
   */
  public constructor(clippingDrawableIndices: Int32Array, clipCount: number) {
    // 正在剪辑（=用于蒙版）的Drawable索引列表
    this._clippingIdList = clippingDrawableIndices;

    // 蒙版数量
    this._clippingIdCount = clipCount;

    this._allClippedDrawRect = new csmRect();
    this._layoutBounds = new csmRect();

    this._clippedDrawableIndexList = [];

    this._matrixForMask = new CubismMatrix44();
    this._matrixForDraw = new CubismMatrix44();

    this._bufferIndex = 0;
  }

  /**
   * 获取管理此蒙版的管理器实例
   * @return 剪辑管理器实例
   */
  public abstract getClippingManager(): ICubismClippingManager;

  /**
   * 相当于析构函数的处理
   */
  public release(): void {
    if (this._layoutBounds != null) {
      this._layoutBounds = null;
    }

    if (this._allClippedDrawRect != null) {
      this._allClippedDrawRect = null;
    }

    if (this._clippedDrawableIndexList != null) {
      this._clippedDrawableIndexList = null;
    }
  }

  /**
   * 添加被此蒙版剪辑的绘制对象
   *
   * @param drawableIndex 添加到剪辑对象的绘制对象索引
   */
  public addClippedDrawable(drawableIndex: number) {
    this._clippedDrawableIndexList.push(drawableIndex);
  }

  public _isUsing: boolean; // 如果当前绘制状态需要蒙版准备，则为true
  public readonly _clippingIdList: Int32Array; // 剪辑蒙版ID列表
  public _clippingIdCount: number; // 剪辑蒙版数量
  public _layoutChannelIndex: number; // 将此剪辑放置在RGBA的哪个通道（0:R, 1:G, 2:B, 3:A）
  public _layoutBounds: csmRect; // 将蒙版放入蒙版通道的哪个区域（View坐标-1~1, UV转换为0~1）
  public _allClippedDrawRect: csmRect; // 在此剪辑中，所有被剪辑的绘制对象的包围矩形（每次更新）
  public _matrixForMask: CubismMatrix44; // 保持蒙版位置计算结果的矩阵
  public _matrixForDraw: CubismMatrix44; // 保持绘制位置计算结果的矩阵
  public _clippedDrawableIndexList: number[]; // 被此蒙版剪辑的绘制对象列表
  public _bufferIndex: number; // 分配给此蒙版的渲染纹理（帧缓冲区）或颜色缓冲区的索引
}

// Namespace definition for compatibility.
import * as $ from './cubismrenderer';
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace Live2DCubismFramework {
  export const CubismBlendMode = $.CubismBlendMode;
  export type CubismBlendMode = $.CubismBlendMode;
  export const CubismRenderer = $.CubismRenderer;
  export type CubismRenderer = $.CubismRenderer;
  export const CubismTextureColor = $.CubismTextureColor;
  export type CubismTextureColor = $.CubismTextureColor;
}
