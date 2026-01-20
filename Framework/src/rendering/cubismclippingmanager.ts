/**
 * Copyright(c) Live2D Inc. All rights reserved.
 *
 * Use of this source code is governed by the Live2D Open Software license
 * that can be found at https://www.live2d.com/eula/live2d-open-software-license-agreement_en.html.
 */

import { Constant } from '../live2dcubismframework';
import { csmVector } from '../type/csmvector';
import { csmRect } from '../type/csmrectf';
import { CubismMatrix44 } from '../math/cubismmatrix44';
import { CubismModel } from '../model/cubismmodel';
import { CubismClippingContext, CubismTextureColor } from './cubismrenderer';
import { CubismLogError, CubismLogWarning } from '../utils/cubismdebug';

const ColorChannelCount = 4; // 实验时1个通道为1，仅RGB为3，包含Alpha为4
const ClippingMaskMaxCountOnDefault = 36; // 每个普通帧缓冲区的最大蒙版数
const ClippingMaskMaxCountOnMultiRenderTexture = 32; // 有2个以上帧缓冲区时，每个帧缓冲区的最大蒙版数

export type ClippingContextConstructor<
  T_ClippingContext extends CubismClippingContext
> = new (
  manager: CubismClippingManager<T_ClippingContext>,
  drawableMasks: Int32Array,
  drawableMaskCounts: number
) => T_ClippingContext;

export interface ICubismClippingManager {
  getClippingMaskBufferSize(): number;
}

export abstract class CubismClippingManager<
  T_ClippingContext extends CubismClippingContext
> implements ICubismClippingManager {
  /**
   * 构造函数
   */
  public constructor(
    clippingContextFactory: ClippingContextConstructor<T_ClippingContext>
  ) {
    this._renderTextureCount = 0;
    this._clippingMaskBufferSize = 256;
    this._clippingContextListForMask = new csmVector<T_ClippingContext>();
    this._clippingContextListForDraw = new csmVector<T_ClippingContext>();
    this._channelColors = new csmVector<CubismTextureColor>();
    this._tmpBoundsOnModel = new csmRect();
    this._tmpMatrix = new CubismMatrix44();
    this._tmpMatrixForMask = new CubismMatrix44();
    this._tmpMatrixForDraw = new CubismMatrix44();

    this._clippingContexttConstructor = clippingContextFactory;

    let tmp: CubismTextureColor = new CubismTextureColor();
    tmp.r = 1.0;
    tmp.g = 0.0;
    tmp.b = 0.0;
    tmp.a = 0.0;
    this._channelColors.pushBack(tmp);

    tmp = new CubismTextureColor();
    tmp.r = 0.0;
    tmp.g = 1.0;
    tmp.b = 0.0;
    tmp.a = 0.0;
    this._channelColors.pushBack(tmp);

    tmp = new CubismTextureColor();
    tmp.r = 0.0;
    tmp.g = 0.0;
    tmp.b = 1.0;
    tmp.a = 0.0;
    this._channelColors.pushBack(tmp);

    tmp = new CubismTextureColor();
    tmp.r = 0.0;
    tmp.g = 0.0;
    tmp.b = 0.0;
    tmp.a = 1.0;
    this._channelColors.pushBack(tmp);
  }

  /**
   * 相当于析构函数的处理
   */
  public release(): void {
    for (let i = 0; i < this._clippingContextListForMask.getSize(); i++) {
      if (this._clippingContextListForMask.at(i)) {
        this._clippingContextListForMask.at(i).release();
        this._clippingContextListForMask.set(i, void 0);
      }
      this._clippingContextListForMask.set(i, null);
    }
    this._clippingContextListForMask = null;

    // _clippingContextListForDraw指向_clippingContextListForMask中的实例。通过上述处理，不需要逐个删除元素。
    for (let i = 0; i < this._clippingContextListForDraw.getSize(); i++) {
      this._clippingContextListForDraw.set(i, null);
    }
    this._clippingContextListForDraw = null;

    for (let i = 0; i < this._channelColors.getSize(); i++) {
      this._channelColors.set(i, null);
    }

    this._channelColors = null;

    if (this._clearedFrameBufferFlags != null) {
      this._clearedFrameBufferFlags.clear();
    }
    this._clearedFrameBufferFlags = null;
  }

  /**
   * 管理器的初始化处理
   * 注册使用剪辑蒙版的绘制对象
   * @param model 模型实例
   * @param renderTextureCount 缓冲区的生成数量
   */
  public initialize(model: CubismModel, renderTextureCount: number): void {
    // 设置渲染纹理的总张数
    // 如果不是1以上的整数，则分别发出警告
    if (renderTextureCount % 1 != 0) {
      CubismLogWarning(
        'The number of render textures must be specified as an integer. The decimal point is rounded down and corrected to an integer.'
      );
      // 去除小数点以下
      renderTextureCount = ~~renderTextureCount;
    }
    if (renderTextureCount < 1) {
      CubismLogWarning(
        'The number of render textures must be an integer greater than or equal to 1. Set the number of render textures to 1.'
      );
    }
    // 如果使用负值，则强制设置为1张
    this._renderTextureCount = renderTextureCount < 1 ? 1 : renderTextureCount;

    this._clearedFrameBufferFlags = new csmVector<boolean>(
      this._renderTextureCount
    );

    // 注册所有使用剪辑蒙版的绘制对象
    // 剪辑蒙版通常限制为使用数个
    for (let i = 0; i < model.getDrawableCount(); i++) {
      if (model.getDrawableMaskCounts()[i] <= 0) {
        // 未使用剪辑蒙版的艺术网格（大多数情况下不使用）
        this._clippingContextListForDraw.pushBack(null);
        continue;
      }

      // 检查是否与现有的ClipContext相同
      let clippingContext: T_ClippingContext = this.findSameClip(
        model.getDrawableMasks()[i],
        model.getDrawableMaskCounts()[i]
      );
      if (clippingContext == null) {
        // 如果不存在相同的蒙版，则生成

        clippingContext = new this._clippingContexttConstructor(
          this,
          model.getDrawableMasks()[i],
          model.getDrawableMaskCounts()[i]
        );
        this._clippingContextListForMask.pushBack(clippingContext);
      }

      clippingContext.addClippedDrawable(i);

      this._clippingContextListForDraw.pushBack(clippingContext);
    }
  }

  /**
   * 确认是否已制作蒙版
   * 如果已制作，则返回相应的剪辑蒙版实例
   * 如果未制作，则返回NULL
   * @param drawableMasks 遮罩绘制对象的绘制对象列表
   * @param drawableMaskCounts 遮罩绘制对象的绘制对象数量
   * @return 如果存在相应的剪辑蒙版，则返回实例，否则返回NULL
   */
  public findSameClip(
    drawableMasks: Int32Array,
    drawableMaskCounts: number
  ): T_ClippingContext {
    // 确认是否与已创建的ClippingContext一致
    for (let i = 0; i < this._clippingContextListForMask.getSize(); i++) {
      const clippingContext: T_ClippingContext =
        this._clippingContextListForMask.at(i);
      const count: number = clippingContext._clippingIdCount;

      // 如果数量不同，则为不同的对象
      if (count != drawableMaskCounts) {
        continue;
      }

      let sameCount = 0;

      // 确认是否持有相同的ID。由于数组数量相同，如果一致的数量相同，则认为持有相同的对象
      for (let j = 0; j < count; j++) {
        const clipId: number = clippingContext._clippingIdList[j];

        for (let k = 0; k < count; k++) {
          if (drawableMasks[k] == clipId) {
            sameCount++;
            break;
          }
        }
      }

      if (sameCount == count) {
        return clippingContext;
      }
    }

    return null; // 未找到
  }

  /**
   * 计算用于高精度蒙版处理的矩阵
   * @param model 模型实例
   * @param isRightHanded 处理是否为右手坐标系
   */
  public setupMatrixForHighPrecision(
    model: CubismModel,
    isRightHanded: boolean
  ): void {
    // 准备所有剪辑
    // 如果使用相同的剪辑（如果是多个，则合并为一个剪辑），则仅设置一次
    let usingClipCount = 0;
    for (
      let clipIndex = 0;
      clipIndex < this._clippingContextListForMask.getSize();
      clipIndex++
    ) {
      // 关于一个剪辑蒙版
      const cc: T_ClippingContext =
        this._clippingContextListForMask.at(clipIndex);

      // 计算包围使用此剪辑的整个绘制对象群的矩形
      this.calcClippedDrawTotalBounds(model, cc);

      if (cc._isUsing) {
        usingClipCount++; // 计数为使用中
      }
    }

    // 蒙版矩阵创建处理
    if (usingClipCount > 0) {
      this.setupLayoutBounds(0);

      // 如果大小与渲染纹理的张数不符，则进行调整
      if (this._clearedFrameBufferFlags.getSize() != this._renderTextureCount) {
        this._clearedFrameBufferFlags.clear();
        for (let i = 0; i < this._renderTextureCount; i++) {
          this._clearedFrameBufferFlags.pushBack(false);
        }
      } else {
        // 在每帧开始时初始化蒙版的清除标志
        for (let i = 0; i < this._renderTextureCount; i++) {
          this._clearedFrameBufferFlags.set(i, false);
        }
      }

      // 实际生成蒙版
      // 决定如何布局和绘制所有蒙版，并存储在 ClipContext , ClippedDrawContext 中
      for (
        let clipIndex = 0;
        clipIndex < this._clippingContextListForMask.getSize();
        clipIndex++
      ) {
        // --- 实际绘制一个蒙版 ---
        const clipContext: T_ClippingContext =
          this._clippingContextListForMask.at(clipIndex);
        const allClippedDrawRect: csmRect = clipContext._allClippedDrawRect; // 使用此蒙版的所有绘制对象在逻辑坐标上的包围矩形
        const layoutBoundsOnTex01 = clipContext._layoutBounds; // 将蒙版放入其中
        const margin = 0.05;
        let scaleX = 0.0;
        let scaleY = 0.0;
        const ppu: number = model.getPixelsPerUnit();
        const maskPixelSize: number = clipContext
          .getClippingManager()
          .getClippingMaskBufferSize();
        const physicalMaskWidth: number =
          layoutBoundsOnTex01.width * maskPixelSize;
        const physicalMaskHeight: number =
          layoutBoundsOnTex01.height * maskPixelSize;

        this._tmpBoundsOnModel.setRect(allClippedDrawRect);
        if (this._tmpBoundsOnModel.width * ppu > physicalMaskWidth) {
          this._tmpBoundsOnModel.expand(allClippedDrawRect.width * margin, 0.0);
          scaleX = layoutBoundsOnTex01.width / this._tmpBoundsOnModel.width;
        } else {
          scaleX = ppu / physicalMaskWidth;
        }

        if (this._tmpBoundsOnModel.height * ppu > physicalMaskHeight) {
          this._tmpBoundsOnModel.expand(
            0.0,
            allClippedDrawRect.height * margin
          );
          scaleY = layoutBoundsOnTex01.height / this._tmpBoundsOnModel.height;
        } else {
          scaleY = ppu / physicalMaskHeight;
        }

        // 计算生成蒙版时使用的矩阵
        this.createMatrixForMask(
          isRightHanded,
          layoutBoundsOnTex01,
          scaleX,
          scaleY
        );

        clipContext._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray());
        clipContext._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
      }
    }
  }

  /**
   * 创建用于蒙版制作和绘制的矩阵。
   * @param isRightHanded 指定是否将坐标作为右手坐标系处理
   * @param layoutBoundsOnTex01 容纳蒙版的区域
   * @param scaleX 绘制对象的伸缩率
   * @param scaleY 绘制对象的伸缩率
   */
  public createMatrixForMask(
    isRightHanded: boolean,
    layoutBoundsOnTex01: csmRect,
    scaleX: number,
    scaleY: number
  ): void {
    this._tmpMatrix.loadIdentity();
    {
      // 将 Layout0..1 转换为 -1..1
      this._tmpMatrix.translateRelative(-1.0, -1.0);
      this._tmpMatrix.scaleRelative(2.0, 2.0);
    }
    {
      // view to Layout0..1
      this._tmpMatrix.translateRelative(
        layoutBoundsOnTex01.x,
        layoutBoundsOnTex01.y
      ); //new = [translate]
      this._tmpMatrix.scaleRelative(scaleX, scaleY); //new = [translate][scale]
      this._tmpMatrix.translateRelative(
        -this._tmpBoundsOnModel.x,
        -this._tmpBoundsOnModel.y
      ); //new = [translate][scale][translate]
    }
    // tmpMatrixForMask 为计算结果
    this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray());

    this._tmpMatrix.loadIdentity();
    {
      this._tmpMatrix.translateRelative(
        layoutBoundsOnTex01.x,
        layoutBoundsOnTex01.y * (isRightHanded ? -1.0 : 1.0)
      ); //new = [translate]
      this._tmpMatrix.scaleRelative(
        scaleX,
        scaleY * (isRightHanded ? -1.0 : 1.0)
      ); //new = [translate][scale]
      this._tmpMatrix.translateRelative(
        -this._tmpBoundsOnModel.x,
        -this._tmpBoundsOnModel.y
      ); //new = [translate][scale][translate]
    }

    this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray());
  }

  /**
   * 布局剪辑上下文
   * 尽可能充分利用指定数量的渲染纹理来布局蒙版
   * 如果蒙版组的数量为4以下，则在RGBA各通道配置一个蒙版；如果为5以上6以下，则将RGBA配置为2,2,1,1。
   *
   * @param usingClipCount 要配置的剪辑上下文数量
   */
  public setupLayoutBounds(usingClipCount: number): void {
    const useClippingMaskMaxCount =
      this._renderTextureCount <= 1
        ? ClippingMaskMaxCountOnDefault
        : ClippingMaskMaxCountOnMultiRenderTexture * this._renderTextureCount;

    if (usingClipCount <= 0 || usingClipCount > useClippingMaskMaxCount) {
      if (usingClipCount > useClippingMaskMaxCount) {
        // 发出蒙版限制数量的警告
        CubismLogError(
          'not supported mask count : {0}\n[Details] render texture count : {1}, mask count : {2}',
          usingClipCount - useClippingMaskMaxCount,
          this._renderTextureCount,
          usingClipCount
        );
      }
      // 在这种情况下，每次清除一个蒙版目标并使用
      for (
        let index = 0;
        index < this._clippingContextListForMask.getSize();
        index++
      ) {
        const clipContext: T_ClippingContext =
          this._clippingContextListForMask.at(index);
        clipContext._layoutChannelIndex = 0; // 反正每次都会清除，所以固定
        clipContext._layoutBounds.x = 0.0;
        clipContext._layoutBounds.y = 0.0;
        clipContext._layoutBounds.width = 1.0;
        clipContext._layoutBounds.height = 1.0;
        clipContext._bufferIndex = 0;
      }
      return;
    }

    // 如果渲染纹理为1张，则分割为9份（最大36张）
    const layoutCountMaxValue = this._renderTextureCount <= 1 ? 9 : 8;

    // 尽可能充分利用指定数量的渲染纹理来布局蒙版（默认为1）。
    // 如果蒙版组的数量为4以下，则在RGBA各通道配置一个蒙版；如果为5以上6以下，则将RGBA配置为2,2,1,1。
    let countPerSheetDiv: number = usingClipCount / this._renderTextureCount; // 每张渲染纹理分配多少张。
    const reduceLayoutTextureCount: number =
      usingClipCount % this._renderTextureCount; // 减少一张布局数量的渲染纹理数量（仅针对这些数量的渲染纹理）。

    // 为了获取分配给一张的蒙版分割数，向上取整
    countPerSheetDiv = Math.ceil(countPerSheetDiv);

    // 依次使用RGBA
    let divCount: number = countPerSheetDiv / ColorChannelCount; // 配置在一个通道的基本蒙版
    const modCount: number = countPerSheetDiv % ColorChannelCount; // 余数，按此编号之前的通道逐个分配（不是索引）

    // 舍去小数点以下
    divCount = ~~divCount;

    // 准备RGBA各个通道（0:R, 1:G, 2:B, 3:A）
    let curClipIndex = 0; // 依次设置

    for (
      let renderTextureIndex = 0;
      renderTextureIndex < this._renderTextureCount;
      renderTextureIndex++
    ) {
      for (
        let channelIndex = 0;
        channelIndex < ColorChannelCount;
        channelIndex++
      ) {
        // 在此通道布局的数量
        // NOTE: 布局数 = 配置在一个通道的基本蒙版 + 如果是放置剩余蒙版的通道则加1
        let layoutCount: number = divCount + (channelIndex < modCount ? 1 : 0);

        // 决定在减少一张布局数量时执行此操作的通道
        // 当div为0时，调整为在正常索引范围内
        const checkChannelIndex = modCount + (divCount < 1 ? -1 : 0);

        // 如果本次是目标通道，且存在减少一张布局数量的渲染纹理
        if (channelIndex == checkChannelIndex && reduceLayoutTextureCount > 0) {
          // 如果当前渲染纹理是目标渲染纹理，则减少一张布局数量。
          layoutCount -= !(renderTextureIndex < reduceLayoutTextureCount)
            ? 1
            : 0;
        }

        // 决定分割方法
        if (layoutCount == 0) {
          // 什么也不做
        } else if (layoutCount == 1) {
          // 全部照原样使用
          const clipContext: T_ClippingContext =
            this._clippingContextListForMask.at(curClipIndex++);
          clipContext._layoutChannelIndex = channelIndex;
          clipContext._layoutBounds.x = 0.0;
          clipContext._layoutBounds.y = 0.0;
          clipContext._layoutBounds.width = 1.0;
          clipContext._layoutBounds.height = 1.0;
          clipContext._bufferIndex = renderTextureIndex;
        } else if (layoutCount == 2) {
          for (let i = 0; i < layoutCount; i++) {
            let xpos: number = i % 2;

            // 舍去小数点以下
            xpos = ~~xpos;

            const cc: T_ClippingContext = this._clippingContextListForMask.at(
              curClipIndex++
            );
            cc._layoutChannelIndex = channelIndex;

            // 将UV分解为2个使用
            cc._layoutBounds.x = xpos * 0.5;
            cc._layoutBounds.y = 0.0;
            cc._layoutBounds.width = 0.5;
            cc._layoutBounds.height = 1.0;
            cc._bufferIndex = renderTextureIndex;
          }
        } else if (layoutCount <= 4) {
          // 4分割使用
          for (let i = 0; i < layoutCount; i++) {
            let xpos: number = i % 2;
            let ypos: number = i / 2;

            // 舍去小数点以下
            xpos = ~~xpos;
            ypos = ~~ypos;

            const cc = this._clippingContextListForMask.at(curClipIndex++);
            cc._layoutChannelIndex = channelIndex;

            cc._layoutBounds.x = xpos * 0.5;
            cc._layoutBounds.y = ypos * 0.5;
            cc._layoutBounds.width = 0.5;
            cc._layoutBounds.height = 0.5;
            cc._bufferIndex = renderTextureIndex;
          }
        } else if (layoutCount <= layoutCountMaxValue) {
          // 9分割使用
          for (let i = 0; i < layoutCount; i++) {
            let xpos = i % 3;
            let ypos = i / 3;

            // 舍去小数点以下
            xpos = ~~xpos;
            ypos = ~~ypos;

            const cc: T_ClippingContext = this._clippingContextListForMask.at(
              curClipIndex++
            );
            cc._layoutChannelIndex = channelIndex;

            cc._layoutBounds.x = xpos / 3.0;
            cc._layoutBounds.y = ypos / 3.0;
            cc._layoutBounds.width = 1.0 / 3.0;
            cc._layoutBounds.height = 1.0 / 3.0;
            cc._bufferIndex = renderTextureIndex;
          }
        } else {
          // 超过蒙版限制张数时的处理
          CubismLogError(
            'not supported mask count : {0}\n[Details] render texture count : {1}, mask count : {2}',
            usingClipCount - useClippingMaskMaxCount,
            this._renderTextureCount,
            usingClipCount
          );

          // 在SetupShaderProgram中会发生越界访问，因此暂时放入数值
          // 当然绘制结果将不再正确
          for (let index = 0; index < layoutCount; index++) {
            const cc: T_ClippingContext = this._clippingContextListForMask.at(
              curClipIndex++
            );

            cc._layoutChannelIndex = 0;

            cc._layoutBounds.x = 0.0;
            cc._layoutBounds.y = 0.0;
            cc._layoutBounds.width = 1.0;
            cc._layoutBounds.height = 1.0;
            cc._bufferIndex = 0;
          }
        }
      }
    }
  }

  /**
   * 计算包围整个被蒙版遮挡的绘制对象群的矩形（模型坐标系）
   * @param model 模型实例
   * @param clippingContext 剪辑蒙版的上下文
   */
  public calcClippedDrawTotalBounds(
    model: CubismModel,
    clippingContext: T_ClippingContext
  ): void {
    // 被剪辑蒙版（被蒙版遮挡的绘制对象）的整体矩形
    let clippedDrawTotalMinX: number = Number.MAX_VALUE;
    let clippedDrawTotalMinY: number = Number.MAX_VALUE;
    let clippedDrawTotalMaxX: number = Number.MIN_VALUE;
    let clippedDrawTotalMaxY: number = Number.MIN_VALUE;

    // 判定是否真的需要此蒙版
    // 如果使用此剪辑的“绘制对象”即使有一个可用，也需要生成蒙版
    const clippedDrawCount: number =
      clippingContext._clippedDrawableIndexList.length;

    for (
      let clippedDrawableIndex = 0;
      clippedDrawableIndex < clippedDrawCount;
      clippedDrawableIndex++
    ) {
      // 计算使用蒙版的绘制对象的绘制矩形
      const drawableIndex: number =
        clippingContext._clippedDrawableIndexList[clippedDrawableIndex];

      const drawableVertexCount: number =
        model.getDrawableVertexCount(drawableIndex);
      const drawableVertexes: Float32Array =
        model.getDrawableVertices(drawableIndex);

      let minX: number = Number.MAX_VALUE;
      let minY: number = Number.MAX_VALUE;
      let maxX: number = -Number.MAX_VALUE;
      let maxY: number = -Number.MAX_VALUE;

      const loop: number = drawableVertexCount * Constant.vertexStep;
      for (
        let pi: number = Constant.vertexOffset;
        pi < loop;
        pi += Constant.vertexStep
      ) {
        const x: number = drawableVertexes[pi];
        const y: number = drawableVertexes[pi + 1];

        if (x < minX) {
          minX = x;
        }
        if (x > maxX) {
          maxX = x;
        }
        if (y < minY) {
          minY = y;
        }
        if (y > maxY) {
          maxY = y;
        }
      }

      // 未能获取任何有效点，因此跳过
      if (minX == Number.MAX_VALUE) {
        continue;
      }

      // 反映到整体矩形
      if (minX < clippedDrawTotalMinX) {
        clippedDrawTotalMinX = minX;
      }
      if (minY < clippedDrawTotalMinY) {
        clippedDrawTotalMinY = minY;
      }
      if (maxX > clippedDrawTotalMaxX) {
        clippedDrawTotalMaxX = maxX;
      }
      if (maxY > clippedDrawTotalMaxY) {
        clippedDrawTotalMaxY = maxY;
      }

      if (clippedDrawTotalMinX == Number.MAX_VALUE) {
        clippingContext._allClippedDrawRect.x = 0.0;
        clippingContext._allClippedDrawRect.y = 0.0;
        clippingContext._allClippedDrawRect.width = 0.0;
        clippingContext._allClippedDrawRect.height = 0.0;
        clippingContext._isUsing = false;
      } else {
        clippingContext._isUsing = true;
        const w: number = clippedDrawTotalMaxX - clippedDrawTotalMinX;
        const h: number = clippedDrawTotalMaxY - clippedDrawTotalMinY;
        clippingContext._allClippedDrawRect.x = clippedDrawTotalMinX;
        clippingContext._allClippedDrawRect.y = clippedDrawTotalMinY;
        clippingContext._allClippedDrawRect.width = w;
        clippingContext._allClippedDrawRect.height = h;
      }
    }
  }

  /**
   * 获取用于画面绘制的剪辑蒙版列表
   * @return 用于画面绘制的剪辑蒙版列表
   */
  public getClippingContextListForDraw(): csmVector<T_ClippingContext> {
    return this._clippingContextListForDraw;
  }

  /**
   * 获取剪辑蒙版缓冲区的大小
   * @return 剪辑蒙版缓冲区的大小
   */
  public getClippingMaskBufferSize(): number {
    return this._clippingMaskBufferSize;
  }

  /**
   * 获取此缓冲区的渲染纹理张数
   * @return 此缓冲区的渲染纹理张数
   */
  public getRenderTextureCount(): number {
    return this._renderTextureCount;
  }

  /**
   * 获取颜色通道（RGBA）的标志
   * @param channelNo 颜色通道（RGBA）编号（0:R, 1:G, 2:B, 3:A）
   */
  public getChannelFlagAsColor(channelNo: number): CubismTextureColor {
    return this._channelColors.at(channelNo);
  }

  /**
   * 设置剪辑蒙版缓冲区的大小
   * @param size 剪辑蒙版缓冲区的大小
   */
  public setClippingMaskBufferSize(size: number): void {
    this._clippingMaskBufferSize = size;
  }

  protected _clearedFrameBufferFlags: csmVector<boolean>; // 蒙版清除标志数组

  protected _channelColors: csmVector<CubismTextureColor>;
  protected _clippingContextListForMask: csmVector<T_ClippingContext>; // 蒙版用剪辑上下文列表
  protected _clippingContextListForDraw: csmVector<T_ClippingContext>; // 绘制用剪辑上下文列表
  protected _clippingMaskBufferSize: number; // 剪辑蒙版缓冲区大小（初始值：256）
  protected _renderTextureCount: number; // 生成的渲染纹理张数

  protected _tmpMatrix: CubismMatrix44; // 蒙版计算用矩阵
  protected _tmpMatrixForMask: CubismMatrix44; // 蒙版计算用矩阵
  protected _tmpMatrixForDraw: CubismMatrix44; // 蒙版计算用矩阵
  protected _tmpBoundsOnModel: csmRect; // 蒙版配置计算用矩形

  protected _clippingContexttConstructor: ClippingContextConstructor<T_ClippingContext>;
}
