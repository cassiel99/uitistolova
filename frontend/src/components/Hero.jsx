import campusBuilding from '../assets/images/campus-building.png'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__circles">
        <span />
        <span />
        <span />
      </div>
      <div className="container hero__inner">
        <div>
          <h1 className="hero__title">
            Твой обед
            <br />
            начинается здесь
          </h1>
          <p className="hero__subtitle">
            Меню столовой ЮУТУ в реальном времени: новинки, популярные блюда и актуальное наличие на каждый день.
          </p>
          <a href="#menu" className="btn btn--light">
            Перейти в меню
          </a>
        </div>
        <div className="hero__decor">
          <div className="hero__plate-wrap">
            <img className="hero__plate" src={campusBuilding} alt="Главный корпус ЮУТУ" />
          </div>
        </div>
      </div>
    </section>
  )
}
