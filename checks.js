const CHECK_OKAY = "\u2713";
const CHECK_ERROR = "\u2718";

class Check {
	constructor(type, x, y, ctx) {
		this.ctx = ctx;

		this.type = type;
		this.x = x - this.ctx.measureText(type).width / 2;
		this.y = y;

		this.alpha = 1;
		
		if (this.type === CHECK_ERROR) {
			this.color = "rgba(255, 0, 0, ";
		} else {
			this.color = "rgba(0, 255, 0, ";
		}

		this.active = true;
	}

	isOver() {
		return this.alpha <= 0;
	}

	update(id) {
		if (id % 2 !== 0) return;

		this.y -= 2;
		this.alpha -= 0.1;
	}

	clear() {
		this.ctx.clearRect(this.x - 50, this.y - 50, 100, 100)
	}

	draw() {
		this.ctx.clearRect(this.x - 50, this.y - 50, 100, 100);
		this.ctx.fillStyle = this.color + this.alpha + ")";
		this.ctx.fillText(this.type, this.x, this.y);
	}
}
