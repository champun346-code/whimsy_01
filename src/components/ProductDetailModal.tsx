import React, { useEffect, useState } from 'react';
import { Check, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatKRW } from '../constants/initialData';
import { InquiryRecord, InquiryType, Product } from '../types/store';
import { GarmentArtwork } from './GarmentArtwork';

interface ProductDetailModalProps {
  product: Product | null;
  isWished: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
  onSubmitInquiry: (inquiry: Omit<InquiryRecord, 'id' | 'createdAt'>) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWished,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onSubmitInquiry,
}) => {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeFormType, setActiveFormType] = useState<InquiryType | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedType, setSubmittedType] = useState<InquiryType | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || product.sizeRange);
      setQuantity(1);
      setActiveFormType(null);
      setCustomerName('');
      setCustomerPhone('');
      setMessage('');
      setFormError('');
      setSubmittedType(null);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const soldOut = product.status === '품절';

  const handleToggleForm = (type: InquiryType) => {
    setFormError('');
    setSubmittedType(null);
    setActiveFormType((prev) => (prev === type ? null : type));
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFormType) return;
    if (!customerName.trim()) {
      setFormError('성함을 입력해 주세요.');
      return;
    }
    if (!customerPhone.trim()) {
      setFormError('연락처를 입력해 주세요.');
      return;
    }
    if (!message.trim()) {
      setFormError(
        activeFormType === 'purchase'
          ? '구매 문의 내용을 입력해 주세요.'
          : '상품 문의 내용을 입력해 주세요.'
      );
      return;
    }
    setFormError('');
    const isPurchase = activeFormType === 'purchase';
    onSubmitInquiry({
      type: activeFormType,
      productId: product.id,
      productName: product.name,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      size: isPurchase
        ? `${selectedSize} · ${quantity}개 (${formatKRW(product.price * quantity)})`
        : selectedSize,
      message: message.trim(),
    });
    setSubmittedType(activeFormType);
    setCustomerName('');
    setCustomerPhone('');
    setMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2C2A29]/55 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAF8F5] rounded-xl shadow-2xl border border-[#2C2A29]/10 animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/92 border border-[#2C2A29]/10 text-[#2C2A29] inline-flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          aria-label="상세 창 닫기"
        >
          <X className="w-[18px] h-[18px]" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Enlarged Artwork / Photo */}
          <div className="relative aspect-[5/6] md:aspect-auto md:min-h-[540px] bg-[#F2ECE4]">
            <GarmentArtwork
              artConfig={product.artConfig}
              imageUrl={product.imageUrl}
              alt={`${product.name} 확대 이미지`}
            />
            {soldOut && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded bg-[#2C2A29] text-[#FAF8F5] text-[12px] font-medium">
                품절
              </span>
            )}
          </div>

          {/* Product Details & Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-[12.5px] text-[#7A746E] mb-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.colorway}</span>
              {product.badge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C97A63] font-medium">{product.badge}</span>
                </>
              )}
            </div>

            <h2
              id="pdp-modal-title"
              className="text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[#2C2A29] leading-[1.3] pr-8"
            >
              {product.name}
            </h2>

            <p className="mt-2 text-[14px] leading-[1.6] text-[#5E5955]">{product.summary}</p>

            <div className="mt-5 pb-5 border-b border-[#2C2A29]/10 flex items-baseline justify-between">
              <span
                className={`text-[22px] font-bold tabular-nums ${
                  soldOut ? 'text-[#9A948E] line-through' : 'text-[#2C2A29]'
                }`}
              >
                {formatKRW(product.price)}
              </span>
              <span
                className={`text-[12.5px] font-medium ${
                  soldOut ? 'text-[#9A4E39]' : 'text-[#5F7362]'
                }`}
              >
                {product.status}
              </span>
            </div>

            {/* Size Selection */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[13px] font-semibold text-[#2C2A29]">사이즈 선택</span>
                <span className="text-[12px] text-[#7A746E]">권장 연령 {product.sizeRange}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {product.sizes.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={soldOut}
                      onClick={() => setSelectedSize(sz)}
                      className={`h-10 px-2 rounded-md text-[12.5px] font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#2C2A29] text-[#FAF8F5]'
                          : 'bg-white border border-[#2C2A29]/15 text-[#2C2A29] hover:border-[#2C2A29]/40'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#2C2A29]">수량</span>
              <div className="inline-flex items-center border border-[#2C2A29]/15 rounded-md bg-white">
                <button
                  type="button"
                  disabled={soldOut || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 inline-flex items-center justify-center text-[#2C2A29] disabled:opacity-35 cursor-pointer"
                  aria-label="수량 감소"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-[14px] font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={soldOut}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-9 h-9 inline-flex items-center justify-center text-[#2C2A29] disabled:opacity-35 cursor-pointer"
                  aria-label="수량 증가"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                disabled={soldOut}
                onClick={() => onAddToCart(product, selectedSize, quantity)}
                className="flex-1 h-12 rounded-md bg-[#2C2A29] text-[#FAF8F5] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#C97A63] transition-colors cursor-pointer disabled:bg-[#B8B2AC] disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                {soldOut ? '일시 품절 상품' : `장바구니 담기 · ${formatKRW(product.price * quantity)}`}
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`w-12 h-12 rounded-md border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isWished
                    ? 'bg-[#C97A63]/10 border-[#C97A63] text-[#C97A63]'
                    : 'bg-white border-[#2C2A29]/15 text-[#2C2A29] hover:border-[#C97A63]'
                }`}
                aria-label={isWished ? '찜 해제' : '찜하기'}
              >
                <Heart className="w-[18px] h-[18px]" fill={isWished ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Fabric / Description / Care */}
            <div className="mt-6 pt-5 border-t border-[#2C2A29]/10 space-y-4 text-[13.5px]">
              <p className="leading-[1.7] text-[#4E4944]">{product.description}</p>
              <dl className="space-y-2 pt-1 text-[13px]">
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-[#7A746E] font-medium">소재/혼용률</dt>
                  <dd className="text-[#2C2A29]">{product.fabric}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-[#7A746E] font-medium">세탁 안내</dt>
                  <dd className="text-[#2C2A29]">{product.care}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-[#7A746E] font-medium">사이즈 범위</dt>
                  <dd className="text-[#2C2A29]">{product.sizeRange}</dd>
                </div>
              </dl>
            </div>

            {/* Separate Purchase Inquiry / Product Inquiry Forms */}
            <div className="mt-6 pt-5 border-t border-[#2C2A29]/10">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleToggleForm('purchase')}
                  className={`h-11 rounded-md text-[13.5px] font-medium transition-colors cursor-pointer ${
                    activeFormType === 'purchase'
                      ? 'bg-[#C97A63] text-white border border-[#C97A63]'
                      : 'border border-[#C97A63]/45 bg-white text-[#9A4E39] hover:bg-[#C97A63]/8'
                  }`}
                >
                  구매 문의
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleForm('inquiry')}
                  className={`h-11 rounded-md text-[13.5px] font-medium transition-colors cursor-pointer ${
                    activeFormType === 'inquiry'
                      ? 'bg-[#2C2A29] text-[#FAF8F5] border border-[#2C2A29]'
                      : 'border border-[#2C2A29]/20 bg-white text-[#2C2A29] hover:bg-[#F4EFE9]'
                  }`}
                >
                  상품 문의
                </button>
              </div>

              {activeFormType && (
                <div className="mt-4 p-4 rounded-lg bg-white border border-[#2C2A29]/10 animate-fade-in">
                  {submittedType === activeFormType ? (
                    <div className="py-4 text-center">
                      <div className="w-9 h-9 rounded-full bg-[#7E9181]/15 text-[#5F7362] inline-flex items-center justify-center mb-2">
                        <Check className="w-5 h-5" />
                      </div>
                      <p className="text-[14px] font-semibold text-[#2C2A29]">
                        {activeFormType === 'purchase'
                          ? '구매 문의가 정상적으로 접수되었습니다'
                          : '상품 문의가 정상적으로 접수되었습니다'}
                      </p>
                      <p className="text-[12.5px] text-[#6E6A66] mt-1">
                        운영시간 내 남겨주신 연락처로 빠르게 안내드리겠습니다.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2C2A29]/8">
                        <span className="text-[13px] font-semibold text-[#2C2A29]">
                          {activeFormType === 'purchase' ? '구매 문의 작성' : '상품 문의 작성'}
                        </span>
                        <span className="text-[12px] text-[#7A746E] tabular-nums">
                          {activeFormType === 'purchase'
                            ? `${selectedSize} · ${quantity}개 (${formatKRW(product.price * quantity)})`
                            : `선택 사이즈: ${selectedSize}`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder="성함"
                          className="h-10 px-3 rounded-md border border-[#2C2A29]/15 text-[13.5px] bg-[#FAF8F5] focus:outline-none focus:border-[#C97A63]"
                        />
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => {
                            setCustomerPhone(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder="연락처 (예: 010-1234-5678)"
                          className="h-10 px-3 rounded-md border border-[#2C2A29]/15 text-[13.5px] bg-[#FAF8F5] focus:outline-none focus:border-[#C97A63]"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder={
                          activeFormType === 'purchase'
                            ? '주문 수량, 선물 포장, 수령 희망일, 배송·결제 안내 등 구매 관련 내용을 적어주세요.'
                            : '사이즈 추천, 원단 촉감, 세탁 방법, 재입고 일정 등 상품 관련 궁금한 점을 적어주세요.'
                        }
                        className="w-full p-3 rounded-md border border-[#2C2A29]/15 text-[13.5px] bg-[#FAF8F5] focus:outline-none focus:border-[#C97A63] resize-none"
                      />
                      {formError && (
                        <p className="text-[12.5px] text-[#B94A38] font-medium">{formError}</p>
                      )}
                      <button
                        type="submit"
                        className={`w-full h-10 rounded-md text-white text-[13.5px] font-medium transition-colors cursor-pointer ${
                          activeFormType === 'purchase'
                            ? 'bg-[#C97A63] hover:bg-[#B46852]'
                            : 'bg-[#2C2A29] hover:bg-[#3F3C3A]'
                        }`}
                      >
                        {activeFormType === 'purchase' ? '구매 문의 접수하기' : '상품 문의 접수하기'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
