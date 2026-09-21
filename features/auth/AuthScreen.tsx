'use client'
import { Home, UserRoundCheck, UserRoundPlus } from 'lucide-react'
import { useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperInstance } from 'swiper'

import { Button } from '@/components/ui/button'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'
import {
    authAside,
    authFormsColumn,
    authMain,
    authModeButtonClass,
    authModeIndicator,
    authModeNav,
    authShell,
    authStoryPanel,
    authStorySlide,
    authStorySwiper,
    authStoryTitle,
    homeButton,
} from './style/authscreen.style'

import 'swiper/css'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Tabs, TabsTrigger, TabsList } from '@/components/ui/tabs'
import Logo from '@/components/Logo'

export enum Mode {
    SIGN_IN = 'sign-in',
    SIGN_UP = 'sign-up',
}
const tabModes = [
    {
        label: 'Đăng nhập',
        value: Mode.SIGN_IN,
        icon: <UserRoundCheck className="size-6" />,
    },
    {
        label: 'Đăng ký',
        value: Mode.SIGN_UP,
        icon: <UserRoundPlus className="size-6" />,
    },
]

export default function AuthScreen() {
    const [mode, setMode] = useState<Mode>(Mode.SIGN_IN)
    const storySwiper = useRef<SwiperInstance | null>(null)
    const formSwiper = useRef<SwiperInstance | null>(null)
    const router = useRouter()
    const changeMode = (nextMode: Mode) => {
        const index = nextMode === Mode.SIGN_IN ? 0 : 1
        setMode(nextMode)
        storySwiper.current?.slideTo(index)
        formSwiper.current?.slideTo(index)
    }

    return (
        <div className="flex flex-col items-center justify-center md:px-10 md:pb-10 mt-10">
            <Logo isMinimal={false} className="mb-6" />
            <main className={authMain}>
                <section className={authShell}>
                    <aside className={authAside}>
                        <Button
                            variant="ghost"
                            onClick={() => router.push('/')}
                            className={homeButton}
                        >
                            <Home className="size-6" />
                            <span className="text-sm">Trang chủ</span>
                        </Button>
                        <nav aria-label="Chọn chế độ" className={authModeNav}>
                            {tabModes.map((item) => (
                                <Button
                                    key={item.value}
                                    type="button"
                                    variant="ghost"
                                    onClick={() => changeMode(item.value)}
                                    className={authModeButtonClass(mode, item.value)}
                                >
                                    {mode === item.value ? (
                                        <span className={authModeIndicator} />
                                    ) : null}
                                    {item.value === Mode.SIGN_IN ? item.icon : item.icon}
                                    {item.label}
                                </Button>
                            ))}
                        </nav>
                    </aside>

                    <div className={authStoryPanel}>
                        <Swiper
                            direction="vertical"
                            allowTouchMove={false}
                            speed={650}
                            onSwiper={(swiper) => {
                                storySwiper.current = swiper
                            }}
                            className={authStorySwiper}
                        >
                            <SwiperSlide>
                                <div className={authStorySlide} style={{ gap: 0 }}>
                                    <h1 className={authStoryTitle}>Chào mừng trở lại.</h1>
                                    <DotLottieReact
                                        src="/dynamic/welcome.lottie"
                                        loop
                                        autoplay
                                        style={{ height: '50%', width: '200%' }}
                                    />
                                </div>
                            </SwiperSlide>
                            <SwiperSlide>
                                <div className={authStorySlide}>
                                    <h1 className={authStoryTitle}>Bắt đầu ngay hôm nay.</h1>
                                    <DotLottieReact
                                        src="/dynamic/signup.lottie"
                                        loop
                                        autoplay
                                        style={{ height: '60%' }}
                                    />
                                </div>
                            </SwiperSlide>
                        </Swiper>
                    </div>

                    <div className={authFormsColumn}>
                        <Tabs defaultValue={Mode.SIGN_IN} className="w-[100%] md:hidden">
                            <TabsList className="w-[100%]" style={{ height: 48 }}>
                                {tabModes.map((item) => (
                                    <TabsTrigger
                                        key={item.value}
                                        value={item.value}
                                        className="h-[100%]"
                                        onClick={() => changeMode(item.value)}
                                    >
                                        {item.label}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>

                        <Swiper
                            direction="horizontal"
                            speed={650}
                            onSwiper={(swiper) => {
                                formSwiper.current = swiper
                            }}
                            className="h-full"
                        >
                            <SwiperSlide>
                                <SignInForm onChangeModeAction={() => changeMode(Mode.SIGN_UP)} />
                            </SwiperSlide>
                            <SwiperSlide>
                                <SignUpForm onChangeModeAction={() => changeMode(Mode.SIGN_IN)} />
                            </SwiperSlide>
                        </Swiper>
                    </div>
                </section>
            </main>
        </div>
    )
}
