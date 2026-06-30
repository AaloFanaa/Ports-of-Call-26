import { Anchor } from "lucide-react";
import type { SVGProps } from "react";
const Weltkarte = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={1536}
    height={1024}
    viewBox="0 0 1536 1024"
    shapeRendering="crispEdges"
    {...props}
  >
    <defs>
      <path
        id="hamburg-newyork"
        className="route"
        d="M 746.448 382.753 C 750.579 381.121 734.994 380.771 727.641 394.671 C 728.214 394.853 718.833 404.548 718.705 404.507 L 679.303 413.047 L 420.945 459.141"
        pathLength="1"
      />
      <path
        id="hamburg-shanghai"
        className="route"
        d="M 746.244 383.562 C 742.599 383.585 719.89 341.5 724.649 328.557 C 729.408 315.614 831.026 199.529 845.624 208.945 C 845.46 202.369 1080.225 155.184 1080.342 159.883 C 1081.33 159.547 1137.312 156.125 1135.328 156.8 C 1265.145 165.074 1389.444 212.402 1389.444 212.402 C 1394.036 209.796 1507.841 269.566 1510.894 286.561 C 1528.02 297.185 1505.358 370.839 1500.683 367.939 C 1368.829 608.369 1269.354 542.027 1268.663 542.027 C 1267.972 542.027 1206.931 489.171 1206.931 489.171"
        pathLength="1"
      />
      <path
        id="hamburg-dakar"
        className="route"
        d="M 746.919 383.788 C 746.184 380.1 728.766 384.216 730.748 394.157 C 729.809 394.157 718.766 403.734 717.952 404.348 C 717.138 404.962 693.087 409.475 692.935 409.507 C 659.567 416.499 653.554 477.784 651.768 480.749 C 649.982 483.714 651.711 537.389 652.349 536.939"
        pathLength="1"
      />
      <path
        id="hamburg-sanfrancisco"
        className="route"
        d="M 746.155 382.721 C 745.209 362.837 708.025 326.429 678.271 336.457 C 679.424 339.896 521.881 418.679 502.423 360.619 C 505.292 357.198 487.448 259.268 466.254 237.578 C 454.94 226.572 382.821 234.781 384.718 236.626 L 270.725 242.05 C 244.174 226.417 175.721 222.288 156.687 219.768 L 123.252 218.92 C 102.071 206.241 40.014 248.134 44.759 250.974 C 22.818 258.584 33.64 347.866 28.527 360.611 C 23.414 373.356 67.32 472.599 75.817 461.349 C 95.098 492.034 253.961 489.647 245.425 476.062"
        pathLength="1"
      />
      <path
        id="hamburg-kapstadt"
        className="route"
        d="M 745.576 384.059 C 735.177 376.969 723.467 410.348 710.504 407.81 C 637.639 409.327 636.107 431.744 636.107 434.229 C 635.333 434.108 594.67 553.228 605.492 554.918 C 630.905 638.177 678.834 692.592 684.491 698.325 C 690.148 704.058 758.187 764.343 756.264 759.49 L 796.26 761.976"
        pathLength="1"
      />
      <path
        id="hamburg-sydney"
        className="route"
        d="M 745.626 384.598 C 734.845 378.151 732.77 392.292 728.087 394.331 C 720.478 408.069 672.452 412.424 673.933 409.75 C 623.168 401.682 590.735 456.023 613.251 459.716 C 635.767 463.409 619.611 623.397 615.044 621.03 C 607.696 688.256 693.201 747.116 711.726 770.157 C 730.251 793.198 1281.729 825.297 1282.704 825.691 C 1292.929 829.828 1362.795 820.344 1355.899 816.774 C 1387.91 796.953 1340.393 761.298 1333.222 765.738"
        pathLength="1"
      />
      <path
        id="hamburg-buenosaires"
        className="route"
        d="M 745.111 383.504 C 737.647 381.371 729.932 393.962 725.066 397.752 C 689.875 415.993 672.995 404.591 657.971 417.094 C 596.498 475.458 624.852 598.559 605.521 751.942 C 599.86 785.027 498.175 773.934 499.199 767.949"
        pathLength="1"
      />
      <path
        id="newyork-shanghai"
        className="route"
        d="M 420.318 458.637 C 439.947 447.207 633.695 608.85 660.081 651.272 C 660.093 651.272 780.632 816.301 779.327 816.326 C 1037.029 857.642 1214.075 666.352 1237.202 672.776 C 1243.125 673.167 1255.438 574.773 1254.57 550.89 C 1244.63 514.76 1214.298 484.135 1207.929 489.449"
        pathLength="1"
      />
      <path
        id="newyork-dakar"
        className="route"
        d="M 419.889 458.843 C 419.889 458.843 653.449 536.45 653.096 536.45"
        pathLength="1"
      />
      <path
        id="newyork-sanfrancisco"
        className="route"
        d="M 420.038 459.228 C 467.691 457.895 467.066 566.006 441.907 566.71 C 386.704 556.69 418.345 660.313 354.122 601.896 C 289.899 543.479 240.248 541.558 240.248 541.558 C 203.489 522.284 239.804 472.865 245.968 476.097"
        pathLength="1"
      />
      <path
        id="newyork-kapstadt"
        className="route"
        d="M 419.511 459.663 C 509.85 442.793 648.193 540.753 616.961 637.354 C 599.07 733.964 643.41 886.664 660.872 793.378 C 678.334 700.092 796.381 761.397 796.381 761.397"
        pathLength="1"
      />
      <path
        id="newyork-sydney"
        className="route"
        d="M 419.961 459.678 C 419.961 459.678 648.753 579.978 683.559 654.123 C 718.365 728.268 794.37 826.847 794.37 826.847 C 887.866 949.427 1344.462 868.71 1344.462 868.71 C 1387.563 855.063 1377.455 798.318 1377.988 797.705 C 1374.236 765.949 1332.35 765.786 1332.352 765.807"
        pathLength="1"
      />
      <path
        id="newyork-buenosaires"
        className="route"
        d="M 420.307 459.3 C 426.515 460.192 605.49 451.571 637.709 650.993 C 638.414 651.044 677.171 749.356 626.917 774.042 C 552.972 795.78 500.083 774.768 498.236 769.101"
        pathLength="1"
      />
      <path
        id="shanghai-dakar"
        className="route"
        d="M 1207.657 489.664 C 1266.864 496.802 1253.306 678.329 1226.313 675.075 L 1161.836 706.315 C 967.98 801.422 852.464 819.436 774.556 806.264 C 716.636 775.904 608.469 627.825 614.641 638.462 C 606.009 638.545 568.16 540.054 586.548 539.877 C 584.563 525.271 651.401 525.402 652.912 536.524"
        pathLength="1"
      />
      <path
        id="shanghai-sanfrancisco"
        className="route"
        d="M 1208.096 490.749 C 1208.214 490.427 1241.18 506.701 1240.93 507.388 C 1266.517 520.486 1243.532 625.537 1244.713 657.317 C 1245.894 689.097 1092.199 725.051 1075.022 724.814 C 1057.845 724.577 743.381 795.703 736.308 801.976 C 729.235 808.249 425.307 899.291 436.634 888.916 C 332.716 849.512 259.296 684.959 260.101 685.061 C 260.101 685.061 248.118 578.496 248.118 576.832 C 248.118 575.168 245.614 475.803 245.614 475.803"
        pathLength="1"
      />
      <path
        id="shanghai-kapstadt"
        className="route"
        d="M 1208.042 489.573 C 1207.832 486.666 1251.493 502.917 1252.67 523.795 C 1253.847 544.673 1250.436 624.563 1242.823 666.439 C 1235.21 708.315 995.881 692.78 1005.774 748.153 C 1015.667 803.526 811.351 846.862 796.363 761.403"
        pathLength="1"
      />
      <path
        id="shanghai-sydney"
        className="route"
        d="M 1207.328 489.033 C 1300.042 535.232 1348.333 573.125 1398.677 695.471 C 1412.58 731.495 1407.927 772.566 1369.759 767.968 L 1332.335 766.218"
        pathLength="1"
      />
      <path
        id="shanghai-buenosaires"
        className="route"
        d="M 1207.016 490.542 C 1209.221 484.806 1278.458 520.584 1266.588 549.045 C 1254.718 577.506 1239.992 670.187 1236.905 673.423 C 1233.818 676.659 856.138 797.581 829.441 810.5 C 802.744 823.419 483.798 775.378 498.075 768.275"
        pathLength="1"
      />
      <path
        id="dakar-sanfrancisco"
        className="route"
        d="M 651.798 536.519 C 536.015 582.657 449.215 525.656 408.271 576.022 C 407.798 579.847 406.312 600.668 398.081 606.669 C 301.341 632.903 301.838 612.572 272.732 604.527 C 243.626 596.482 235.441 474.733 244.761 476.661"
        pathLength="1"
      />
      <path
        id="dakar-kapstadt"
        className="route"
        d="M 653.491 536.352 C 550.953 488.278 569.161 599.156 619.198 657.34 C 669.235 715.524 782.485 768.125 797.004 761.169"
        pathLength="1"
      />
      <path
        id="dakar-sydney"
        className="route"
        d="M 653.079 536.896 C 619.72 524.492 606.153 574.631 620.255 590.944 C 634.357 607.257 712.038 772.123 754.629 793.417 C 797.22 814.711 1133.024 911.158 1321.912 885.511 C 1325.519 891.985 1374.131 852.031 1368.536 819.749 C 1362.941 787.467 1345.745 757.276 1332.448 765.283"
        pathLength="1"
      />
      <path
        id="dakar-buenosaires"
        className="route"
        d="M 652.151 536.616 C 590.501 547.939 598.774 584.353 607.552 677.063 C 616.33 769.773 500.935 768.366 500.935 768.366"
        pathLength="1"
      />
      <path
        id="sanfrancisco-kapstadt"
        className="route"
        d="M 245.877 475.924 C 207.213 486.882 242.613 648.357 278.608 638.155 C 344.579 592.284 374.011 641.212 403.346 609.311 C 403.606 606.456 408.046 563.36 417.01 565.286 C 549.144 541.115 626.082 517.823 610.896 589.637 C 595.71 661.451 794.785 776.316 795.576 761.539"
        pathLength="1"
      />
      <path
        id="sanfrancisco-sydney"
        className="route"
        d="M 245.515 475.868 C 239.353 489.616 271.661 706.63 280.241 712.096 C 282.972 746.231 297.79 823.806 379.756 914.219 C 540.815 890.967 905.997 863.772 900.068 865.072 L 1347.846 898.515 C 1426.294 880.392 1350.913 761.27 1332.734 765.47"
        pathLength="1"
      />
      <path
        id="sanfrancisco-buenosaires"
        className="route"
        d="M 246.177 475.689 C 163.108 497.297 352.346 918.213 404.81 904.566 C 406.585 910.625 490.699 896.893 503.154 891.906 C 515.609 886.919 544.254 788.37 499.018 769.397"
        pathLength="1"
      />
      <path
        id="kapstadt-sydney"
        className="route"
        d="M 796.728 762.358 C 775.521 895.249 1163.941 899.981 1279.451 884.055 C 1359.404 862.034 1342.775 763.524 1333.435 765.58"
        pathLength="1"
      />
      <path
        id="kapstadt-buenosaires"
        className="route"
        d="M 796.542 761.823 L 497.292 768.654"
        pathLength="1"
      />
      <path
        id="sydney-buenosaires"
        className="route"
        d="M 1333.535 766.447 C 1379.789 760.636 1396.308 832.354 1365.252 836.256 C 1366.565 836.162 1188.718 884.584 1024.203 891.659 C 922.717 920.994 540.449 794.972 498.053 768.285"
        pathLength="1"
      />
    </defs>
    <g id="routen">
      <g>
        <use href="#hamburg-newyork" />
        <use href="#hamburg-shanghai" />
        <use href="#hamburg-dakar" />
        <use href="#hamburg-sanfrancisco" />
        <use href="#hamburg-kapstadt" />
        <use href="#hamburg-sydney" />
        <use href="#hamburg-buenosaires" />
      </g>
      <g>
        <use href="#newyork-shanghai" />
        <use href="#newyork-dakar" />
        <use href="#newyork-sanfrancisco" />
        <use href="#newyork-kapstadt" />
        <use href="#newyork-sydney" />
        <use href="#newyork-buenosaires" />
      </g>
      <g>
        <use href="#shanghai-dakar" />
        <use href="#shanghai-sanfrancisco" />
        <use href="#shanghai-kapstadt" />
        <use href="#shanghai-sydney" />
        <use href="#shanghai-buenosaires" />
      </g>
      <g>
        <use href="#dakar-sanfrancisco" />
        <use href="#dakar-kapstadt" />
        <use href="#dakar-sydney" />
        <use href="#dakar-buenosaires" />
      </g>
      <g>
        <use href="#sanfrancisco-kapstadt" />
        <use href="#sanfrancisco-sydney" />
        <use href="#sanfrancisco-buenosaires" />
      </g>
      <g>
        <use href="#kapstadt-sydney" />
        <use href="#kapstadt-buenosaires" />
      </g>
      <g>
        <use href="#sydney-buenosaires" />
      </g>
    </g>
    <g id="haefen">
      <g id="hamburg" transform="translate(745.977, 382.921)">
        <rect x={-15} y={-15} width={100} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          Hamburg
        </text>
      </g>
      <g id="newyork" transform="translate(419.619, 459.138)">
        <rect x={-15} y={-15} width={100} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          New York
        </text>
      </g>
      <g id="dakar" transform="translate(652.808, 536.228)">
        <rect x={-15} y={-15} width={80} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          Dakar
        </text>
      </g>
      <g id="buenosaires" transform="translate(497.856, 768.43)">
        <rect x={-15} y={-15} width={120} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          Buenos Aires
        </text>
      </g>
      <g id="kapstadt" transform="translate(796.452, 761.343)">
        <rect x={-15} y={-15} width={100} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          Kapstadt
        </text>
      </g>
      <g id="sydney" transform="translate(1332.51, 765.547)">
        <rect x={-15} y={-15} width={80} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          Sydney
        </text>
      </g>
      <g id="shanghai" transform="translate(1207.15, 489.751)">
        <rect x={-15} y={-15} width={100} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          Shanghai
        </text>
      </g>
      <g id="sanfrancisco" transform="translate(245.193, 475.993)">
        <rect x={-15} y={-15} width={130} height={30} fill="transparent" />
        <Anchor x={-12} y={-12} size={24} />
        <text x={14} y={5} className="hafen-label">
          San Francisco
        </text>
      </g>
    </g>
    {props.children}
  </svg>
);
export default Weltkarte;
